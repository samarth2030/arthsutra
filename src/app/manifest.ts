import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ArthSutra",
    short_name: "ArthSutra",
    description: "Free Indian income tax, SIP, loan, retirement, and budget calculators with client-side privacy.",
    start_url: "/",
    display: "standalone",
    background_color: "#1B1D1F",
    theme_color: "#1B1D1F",
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
    ],
  };
}
