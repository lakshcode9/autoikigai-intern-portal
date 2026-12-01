"use client";

import { useState, useEffect } from "react";

export function HomeFooter() {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="border-t py-6 px-6" style={{ borderColor: "var(--border-default)" }}>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          &copy; {year} Autoikigai. All rights reserved.
        </p>
        <div className="flex items-center gap-6">
          <a
            href="https://autoikigai.space"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs link"
          >
            autoikigai.space
          </a>
          <a
            href="https://autoikigai.space/careers"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs link"
          >
            Careers
          </a>
        </div>
      </div>
    </footer>
  );
}
