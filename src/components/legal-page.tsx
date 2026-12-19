import type { ReactNode } from "react";
import { Section, Card, VStack, Heading, Text, HStack, Button, Divider } from "@astryxdesign/core";
import Link from "next/link";
import SiteFooter from "@/components/site-footer";

export function LegalPageShell({ title, subtitle, updated, children }: { title: string; subtitle: string; updated?: string; children: ReactNode }) {
  return (
    <VStack gap={0}>
      <Section padding={5}>
        <VStack gap={3} style={{ maxWidth: 980, margin: "0 auto", width: "100%" }}>
          <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
            <Link href="/" style={{ textDecoration: "none" }}>
              <Text type="label" color="primary">ArthSutra</Text>
            </Link>
            <HStack gap={2} wrap="wrap">
              <Link href="/" style={{ textDecoration: "none" }}><Button label="Home" variant="ghost" size="sm" /></Link>
              <Link href="/#calculator" style={{ textDecoration: "none" }}><Button label="Calculator" variant="secondary" size="sm" /></Link>
            </HStack>
          </HStack>
          <Card padding={5}>
            <VStack gap={3}>
              <Text type="supporting" color="secondary">LEGAL & TRUST</Text>
              <Heading level={1}>{title}</Heading>
              <Text type="body" color="secondary">{subtitle}</Text>
              {updated ? <Text type="supporting" color="secondary">Last updated: {updated}</Text> : null}
              <Divider />
              <VStack gap={4}>{children}</VStack>
            </VStack>
          </Card>
        </VStack>
      </Section>
      <SiteFooter />
    </VStack>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <VStack gap={2}>
      <Heading level={3}>{title}</Heading>
      <div style={{ color: "var(--color-fg-secondary)", lineHeight: 1.75, fontSize: 15 }}>{children}</div>
    </VStack>
  );
}

export const legalLinkStyle: React.CSSProperties = { color: "#FF9A50", textDecoration: "underline" };
