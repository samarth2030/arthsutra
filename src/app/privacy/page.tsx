import type { Metadata } from "next";
import { LegalPageShell, LegalSection, legalLinkStyle } from "@/components/legal-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "ArthSutra privacy policy: local browser-only calculations, no financial input storage, cookie/analytics/ad disclosures, and India DPDP Act rights.",
  alternates: { canonical: "/privacy" },
  openGraph: { title: `Privacy Policy | ${SITE_NAME}`, description: "Local browser-only calculations, no financial input storage, and India DPDP Act rights.", url: `${SITE_URL}/privacy` },
};

export default function PrivacyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      subtitle="ArthSutra is built to keep your financial inputs private. This policy explains what we do and do not collect."
      updated="December 2026"
    >
      <LegalSection title="1. Local-first calculations (no financial data collected)">
        <p style={{ marginTop: 0 }}>
          ArthSutra runs all financial calculations locally in your browser, including Income Tax, SIP, Loan EMI, Retirement, and Monthly Budget calculators.
          The numbers you enter (income, deductions, expenses, savings, loan amounts, rates, and similar inputs) are processed on your device.
        </p>
        <p style={{ marginBottom: 0 }}>
          <strong>ArthSutra does NOT collect, transmit, or store your financial calculator inputs on a server.</strong> We do not build a profile of your finances from calculator usage.
        </p>
      </LegalSection>

      <LegalSection title="2. Data we do not collect">
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>Financial calculator inputs or results you enter on the site</li>
          <li>Bank statements, tax documents, PAN, Aadhaar, or financial account credentials</li>
          <li>Personalized financial advice requests (we do not provide advisory services)</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Cookies, analytics, and advertising (standard disclosures)">
        <p style={{ marginTop: 0 }}>
          ArthSutra may use essential cookies/local storage to remember preferences such as your cookie choice. If enabled in the future, we may use Google Analytics to understand site usage (for example, page views and device types) in aggregate.
        </p>
        <p>
          If/when third-party advertising (including Google AdSense) is enabled, third-party vendors, including Google, may use cookies to serve ads based on a user&apos;s prior visits to this website or other websites.
          Google&apos;s use of advertising cookies enables it and its partners to serve ads based on your visit to ArthSutra and/or other sites on the Internet.
        </p>
        <p style={{ marginBottom: 0 }}>
          You can opt out of personalized advertising by visiting{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" style={legalLinkStyle}>Google Ads Settings</a>{" "}
          and{" "}
          <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" style={legalLinkStyle}>www.aboutads.info</a>.
          You can also manage cookies in your browser settings or through our cookie preferences control.
        </p>
      </LegalSection>

      <LegalSection title="4. India DPDP Act (user rights and grievance redressal)">
        <p style={{ marginTop: 0 }}>
          We aim to handle personal data in line with applicable Indian data protection requirements, including the Digital Personal Data Protection Act, 2023 (DPDP Act), as applicable.
          Because ArthSutra does not collect or store your financial calculator inputs on our servers, our data footprint is minimal.
        </p>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li><strong>Access:</strong> You may request information about personal data we may hold about you (if any).</li>
          <li><strong>Correction:</strong> You may request correction of inaccurate personal data we may hold.</li>
          <li><strong>Erasure:</strong> You may request deletion of personal data we may hold, subject to legal obligations.</li>
          <li><strong>Grievance redressal:</strong> You may contact us with privacy concerns or complaints.</li>
          <li><strong>Withdraw consent/preferences:</strong> Where consent applies (e.g., optional cookies), you can change your choice via Cookie Preferences.</li>
        </ul>
        <p style={{ marginBottom: 0 }}>
          <strong>Data retention (calculator inputs):</strong> None. Financial inputs are not stored by ArthSutra on a server.
          Any preference stored in your browser (such as cookie choice) remains on your device until you clear it.
        </p>
      </LegalSection>

      <LegalSection title="5. Contact / Grievance">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          For privacy questions, requests, or grievance redressal, contact:{" "}
          <a href="mailto:samarthsharma428@gmail.com" style={legalLinkStyle}>samarthsharma428@gmail.com</a>.
        </p>
      </LegalSection>

      <LegalSection title="6. Changes to this policy">
        <p style={{ marginTop: 0, marginBottom: 0 }}>
          We may update this policy as ArthSutra evolves (for example, if analytics or advertising is enabled). The “Last updated” date at the top of this page will reflect the latest version.
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}
