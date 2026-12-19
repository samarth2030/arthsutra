import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "ArthSutra — India Financial Calculator",
  description:
    "India-focused financial planning workbench: income tax, SIP growth, loan EMI, retirement corpus, and monthly budget with transparent assumptions and exportable reports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
