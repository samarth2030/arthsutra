"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const COOKIE_KEY = "arthsutra_cookie_consent_v1";
type Choice = "all" | "essential";

export function getCookieConsent(): Choice | null {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(COOKIE_KEY);
  return v === "all" || v === "essential" ? v : null;
}

function readInitialOpen(): boolean {
  if (typeof window === "undefined") return false;
  const existing = window.localStorage.getItem(COOKIE_KEY);
  return existing !== "all" && existing !== "essential";
}

export default function CookieBanner() {
  const [open, setOpen] = useState<boolean>(readInitialOpen);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("arthsutra:cookie-preferences-open", onOpen);
    return () => window.removeEventListener("arthsutra:cookie-preferences-open", onOpen);
  }, []);

  const choose = (choice: Choice) => {
    window.localStorage.setItem(COOKIE_KEY, choice);
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      aria-live="polite"
      style={{
        position: "fixed",
        left: 12,
        right: 12,
        bottom: 12,
        zIndex: 1000,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          pointerEvents: "auto",
          width: "min(980px, 100%)",
          background: "#1f2123",
          color: "#F1F1EF",
          border: "1px solid #494C4F",
          borderRadius: 12,
          padding: "14px 16px",
          boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
        }}
      >
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap" }}>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#E2E3E3", maxWidth: 720 }}>
            We use essential cookies to remember your preferences and may use analytics or advertising cookies to improve ArthSutra. See our{" "}
            <Link href="/cookies" style={{ color: "#FF9A50", textDecoration: "underline" }}>Cookie Policy</Link>{" "}
            and{" "}
            <Link href="/privacy" style={{ color: "#FF9A50", textDecoration: "underline" }}>Privacy Policy</Link>.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => choose("essential")}
              style={btnStyle}
              className="cookie-banner-btn"
              aria-label="Accept essential cookies only"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={() => choose("all")}
              style={btnStyle}
              className="cookie-banner-btn"
              aria-label="Accept all cookies"
            >
              Accept All
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  background: "#343638",
  color: "#F1F1EF",
  border: "1px solid #A9ACAF",
  borderRadius: 8,
  padding: "10px 14px",
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer",
  minWidth: 132,
};
