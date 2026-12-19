import type { Metadata } from "next";
import { LegalPageShell, LegalSection, legalLinkStyle } from "@/components/legal-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "ArthSutra cookie policy: essential preference cookies, optional analytics, optional advertising cookies, and how to manage your choices.",
  alternates: { canonical: "/cookies" },
  openGraph: { title: `Cookie Policy | ${SITE_NAME}`, description: "Essential, analytics, and advertising cookie categories and how to manage your preferences.", url: `${SITE_URL}/cookies` },
};

export default function CookiesPage() {
  return (
    <LegalPageShell
      title="Cookie Policy"
      subtitle="This page explains what cookies are, which categories ArthSutra may use, and how you can control them."
      updated="December 2026"
    >
      <LegalSection title="1. What are cookies?">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          Cookies are small text files stored on your device by a website. Similar technologies (like local storage) can also store preferences in your browser.
          ArthSutra uses these technologies mainly to remember your choices and, if enabled later, to measure usage or support ads.
        </p>
      </LegalSection>

      <LegalSection title="2. Cookie categories we use or may use">
        <div style={{ display: "grid", gap: 12 }}>
          <div>
            <p style={{ margin: 0 }}><strong>a) Essential / Preference cookies</strong></p>
            <p style={{ margin: "6px 0 0" }}>
              Required for basic site experience and remembering your settings. Example: remembering your cookie banner choice (Accept All / Essential Only) so it does not reappear on every page load.
            </p>
          </div>
          <div>
            <p style={{ margin: 0 }}><strong>b) Analytics cookies (optional)</strong></p>
            <p style={{ margin: "6px 0 0" }}>
              Help us understand how the site is used (for example, popular pages and general device/browser trends). Example: Google Analytics (if/when enabled).
              These are used to improve ArthSutra and are not used to read your calculator financial inputs.
            </p>
          </div>
          <div>
            <p style={{ margin: 0 }}><strong>c) Advertising cookies (optional/future)</strong></p>
            <p style={{ margin: "6px 0 0" }}>
              Used to show and measure ads, including personalized ads where permitted. Example: Google AdSense (if/when enabled).
              Third-party vendors, including Google, may use cookies to serve ads based on prior visits.
            </p>
          </div>
        </div>
      </LegalSection>

      <LegalSection title="3. Your choices and how to manage cookies">
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li><strong>Cookie consent banner:</strong> On your first visit, you can choose “Accept All” or “Essential Only”.</li>
          <li><strong>Cookie Preferences:</strong> Use the “Cookie Preferences” link in the footer anytime to reopen the banner and change your choice.</li>
          <li><strong>Browser settings:</strong> You can block, delete, or clear cookies/local storage in your browser settings. Note that clearing browser data may reset your saved preferences.</li>
          <li><strong>Ad personalization:</strong> You can manage Google ad personalization at{" "}
            <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" style={legalLinkStyle}>Google Ads Settings</a>{" "}
            and learn more at{" "}
            <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" style={legalLinkStyle}>www.aboutads.info</a>.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="4. More information">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          For privacy details, see our <a href="/privacy" style={legalLinkStyle}>Privacy Policy</a>. For questions, contact{" "}
          <a href="mailto:samarthsharma428@gmail.com" style={legalLinkStyle}>samarthsharma428@gmail.com</a>.
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}
