"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { User, LogOut, ChevronDown } from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";

interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: string;
}

interface UserMenuProps {
  user: SupabaseUser;
  profile: Profile | null;
}

export function UserMenu({ user, profile }: UserMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const displayName = profile?.full_name || user.email?.split("@")[0] || "User";

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 text-sm transition-colors hover:bg-gray-50"
        style={{ border: "1px solid var(--border-default)" }}
      >
        <div
          className="w-6 h-6 flex items-center justify-center text-xs font-medium"
          style={{ background: "var(--bg-surface)", color: "var(--text-muted)" }}
        >
          {displayName.charAt(0).toUpperCase()}
        </div>
        <span className="hidden sm:block max-w-[120px] truncate">{displayName}</span>
        <ChevronDown className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1 w-56 py-1 bg-white shadow-lg z-50"
          style={{ border: "1px solid var(--border-default)" }}
        >
          <div className="px-4 py-3 border-b" style={{ borderColor: "var(--border-default)" }}>
            <p className="text-sm font-medium truncate">{displayName}</p>
            <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
              {user.email}
            </p>
          </div>

          <div className="py-1">
            <button
              onClick={() => {
                router.push("/dashboard/profile");
                setOpen(false);
              }}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left hover:bg-gray-50"
            >
              <User className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
              Profile
            </button>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left hover:bg-gray-50"
              style={{ color: "var(--error)" }}
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
