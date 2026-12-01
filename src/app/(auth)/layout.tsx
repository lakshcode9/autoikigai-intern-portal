import Link from "next/link";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b" style={{ borderColor: "var(--border-default)" }}>
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center">
          <Link href="/" className="flex items-center gap-2">
            <div
              className="w-6 h-6 flex items-center justify-center text-white text-xs font-bold"
              style={{ background: "var(--accent-color)" }}
            >
              A
            </div>
            <span className="text-sm font-semibold tracking-tight">Autoikigai</span>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {children}
        </div>
      </main>

      <Suspense fallback={<div className="h-16" />}>
        <Footer />
      </Suspense>
    </div>
  );
}
