"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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
  const [roleTarget, setRoleTarget] = useState<Student | null>(null);

  useEffect(() => {
    fetch("/api/admin/students")
      .then((res) => res.json())
      .then(setStudents)
      .finally(() => setLoading(false));
  }, []);

  async function toggleRole() {
    if (!roleTarget) return;
    const newRole = roleTarget.role === "admin" ? "student" : "admin";

    const res = await fetch(`/api/admin/students/${roleTarget.id}/role`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: newRole }),
    });

    if (res.ok) {
      setStudents((prev) =>
        prev.map((s) => (s.id === roleTarget.id ? { ...s, role: newRole } : s))
      );
    } else {
      const data = await res.json();
      alert(data.error || "Failed to update role");
    }

    setRoleTarget(null);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Students</h1>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : students.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No students registered yet.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-center w-20">Role</TableHead>
                  <TableHead className="text-center w-24">Quizzes</TableHead>
                  <TableHead className="text-center w-24">Accuracy</TableHead>
                  <TableHead className="text-center w-28">Answered</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">
                      {student.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{student.email}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={student.role === "admin" ? "default" : "secondary"}>
                        {student.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {student.quizzesCompleted}
                    </TableCell>
                    <TableCell className="text-center">
                      <span
                        className={`font-medium ${
                          student.accuracy >= 80
                            ? "text-green-600"
                            : student.accuracy >= 60
                            ? "text-yellow-600"
                            : student.totalAnswered > 0
                            ? "text-destructive"
                            : "text-muted-foreground"
                        }`}
                      >
                        {student.totalAnswered > 0 ? `${student.accuracy}%` : "\u2014"}
                      </span>
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">
                      {student.totalCorrect}/{student.totalAnswered}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setRoleTarget(student)}
                      >
                        Make {student.role === "admin" ? "student" : "admin"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Role change confirmation dialog */}
      <Dialog open={!!roleTarget} onOpenChange={(open) => !open && setRoleTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Role</DialogTitle>
            <DialogDescription>
              Change {roleTarget?.name}&apos;s role to{" "}
              {roleTarget?.role === "admin" ? "student" : "admin"}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleTarget(null)}>
              Cancel
            </Button>
            <Button onClick={toggleRole}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
