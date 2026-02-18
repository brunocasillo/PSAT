"use client";

import { useState, useEffect } from "react";

interface Student {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  totalAnswered: number;
  totalCorrect: number;
  quizzesCompleted: number;
  accuracy: number;
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/students")
      .then((res) => res.json())
      .then(setStudents)
      .finally(() => setLoading(false));
  }, []);

  async function toggleRole(student: Student) {
    const newRole = student.role === "admin" ? "student" : "admin";
    if (
      !confirm(
        `Change ${student.name}'s role to ${newRole}?`
      )
    )
      return;

    const res = await fetch(`/api/admin/students/${student.id}/role`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: newRole }),
    });

    if (res.ok) {
      setStudents((prev) =>
        prev.map((s) => (s.id === student.id ? { ...s, role: newRole } : s))
      );
    } else {
      const data = await res.json();
      alert(data.error || "Failed to update role");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Students</h1>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : students.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No students registered yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium text-center w-20">Role</th>
                <th className="px-4 py-3 font-medium text-center w-24">Quizzes</th>
                <th className="px-4 py-3 font-medium text-center w-24">Accuracy</th>
                <th className="px-4 py-3 font-medium text-center w-28">Answered</th>
                <th className="px-4 py-3 font-medium w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {student.name}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{student.email}</td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        student.role === "admin"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {student.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-gray-700">
                    {student.quizzesCompleted}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`font-medium ${
                        student.accuracy >= 80
                          ? "text-green-600"
                          : student.accuracy >= 60
                          ? "text-yellow-600"
                          : student.totalAnswered > 0
                          ? "text-red-600"
                          : "text-gray-400"
                      }`}
                    >
                      {student.totalAnswered > 0 ? `${student.accuracy}%` : "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-gray-600">
                    {student.totalCorrect}/{student.totalAnswered}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleRole(student)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Make {student.role === "admin" ? "student" : "admin"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
