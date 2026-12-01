"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, FolderKanban, Award, Settings } from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Applications", icon: Users },
  { href: "/admin/cohorts", label: "Cohorts", icon: FolderKanban },
  { href: "/admin/certificates", label: "Certificates", icon: Award },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden md:flex items-center gap-1">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-2 px-3 py-1.5 text-sm transition-colors"
            style={{
              color: isActive ? "white" : "rgba(255,255,255,0.7)",
              background: isActive ? "rgba(255,255,255,0.15)" : "transparent",
            }}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
