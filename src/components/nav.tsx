"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";

interface NavProps {
  userName: string;
  userRole: string;
}

const studentLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/practice", label: "Practice" },
  { href: "/stats", label: "My Stats" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/members", label: "Members" },
];

export default function Nav({ userName, userRole }: NavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="bg-background border-b">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <Link href="/dashboard" className="text-lg font-bold">
            PSAT Study Club
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {studentLinks.map((link) => (
              <Button
                key={link.href}
                asChild
                variant={pathname === link.href ? "secondary" : "ghost"}
                size="sm"
              >
                <Link href={link.href}>{link.label}</Link>
              </Button>
            ))}
            {userRole === "admin" && (
              <Button
                asChild
                variant={pathname.startsWith("/admin") ? "secondary" : "ghost"}
                size="sm"
              >
                <Link href="/admin">Admin</Link>
              </Button>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{userName}</span>
            <form action="/api/auth/signout" method="POST">
              <Button type="submit" variant="outline" size="sm">
                Sign out
              </Button>
            </form>
          </div>

          {/* Mobile hamburger */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64">
              <SheetTitle className="text-lg font-bold">Menu</SheetTitle>
              <div className="flex flex-col gap-1 mt-4">
                {studentLinks.map((link) => (
                  <Button
                    key={link.href}
                    asChild
                    variant={pathname === link.href ? "secondary" : "ghost"}
                    className="justify-start"
                    onClick={() => setOpen(false)}
                  >
                    <Link href={link.href}>{link.label}</Link>
                  </Button>
                ))}
                {userRole === "admin" && (
                  <Button
                    asChild
                    variant={pathname.startsWith("/admin") ? "secondary" : "ghost"}
                    className="justify-start"
                    onClick={() => setOpen(false)}
                  >
                    <Link href="/admin">Admin</Link>
                  </Button>
                )}
              </div>
              <Separator className="my-4" />
              <div className="px-2">
                <p className="text-sm text-muted-foreground mb-3">{userName}</p>
                <form action="/api/auth/signout" method="POST">
                  <Button type="submit" variant="destructive" size="sm" className="w-full">
                    Sign out
                  </Button>
                </form>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
