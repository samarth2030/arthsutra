"use client";

import dynamic from "next/dynamic";

const CookieBannerClient = dynamic(() => import("./cookie-banner"), { ssr: false });

export default function CookieBanner() {
  return <CookieBannerClient />;
}
