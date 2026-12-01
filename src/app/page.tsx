import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { HomeFooter } from "@/components/HomeFooter";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b" style={{ borderColor: "var(--border-default)" }}>
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div
              className="w-6 h-6 flex items-center justify-center text-white text-xs font-bold"
              style={{ background: "var(--accent-color)" }}
            >
              A
            </div>
            <span className="text-sm font-semibold tracking-tight">Autoikigai</span>
            <span
              className="text-xs mono px-2 py-0.5"
              style={{ color: "var(--text-muted)", background: "var(--bg-surface)", border: "1px solid var(--border-default)" }}
            >
              INTERN PORTAL
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-ghost text-sm">
              Sign in
            </Link>
            <Link href="/register" className="btn-primary text-sm">
              Apply now
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl">
            <p className="section-label">Autoikigai Internship</p>
            <h1
              className="text-4xl md:text-5xl font-medium tracking-tight leading-[1.1]"
              style={{ color: "var(--text-primary)" }}
            >
              Work on real problems.
              <br />
              <span style={{ color: "var(--accent-color)" }}>Build real things.</span>
            </h1>
            <p
              className="mt-6 text-lg leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              We are looking for interns to work on applied AI, automation, and intelligent systems.
              No slide decks. No busywork. Actual engineering with real constraints and real feedback.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/register" className="btn-primary text-base px-6 py-3">
                Apply for internship
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://autoikigai.space/careers"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-base px-6 py-3"
              >
                Learn more
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* What we look for */}
          <div className="mt-20 pt-12" style={{ borderTop: "1px dashed var(--border-default)" }}>
            <p className="section-label">What we look for</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              {[
                {
                  title: "Curiosity",
                  desc: "You ask why things work. Then you ask why they break.",
                },
                {
                  title: "Initiative",
                  desc: "You get unstuck without waiting to be told how.",
                },
                {
                  title: "Execution",
                  desc: "You ship. A working rough version beats a perfect plan.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-6"
                  style={{ background: "var(--bg-elevated)", border: "1px dashed var(--border-default)" }}
                >
                  <h3 className="font-medium mb-2">{item.title}</h3>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Suspense fallback={<div className="h-16" />}>
        <HomeFooter />
      </Suspense>
    </div>
  );
}
