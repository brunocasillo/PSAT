import { auth } from "@/lib/auth";
import NavWrapper from "./_components/nav-wrapper";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <>
      {session?.user && (
        <NavWrapper
          userName={session.user.name}
          userRole={session.user.role}
        />
      )}
      {children}
    </>
  );
}
