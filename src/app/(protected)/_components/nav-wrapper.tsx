"use client";

import { usePathname } from "next/navigation";
import Nav from "@/components/nav";

interface Props {
  userName: string;
  userRole: string;
}

export default function NavWrapper({ userName, userRole }: Props) {
  const pathname = usePathname();

  // Don't show student nav on admin pages (admin has its own sidebar)
  // Don't show nav during quiz session
  if (pathname.startsWith("/admin")) return null;
  if (pathname.match(/^\/practice\/[^/]+$/) && !pathname.endsWith("/results")) return null;

  return <Nav userName={userName} userRole={userRole} />;
}
