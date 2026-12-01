"use client";

import { useState, useEffect } from "react";

export function Footer() {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="border-t py-6 px-6" style={{ borderColor: "var(--border-default)" }}>
      <div className="max-w-7xl mx-auto text-center">
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          &copy; {year} Autoikigai. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
