import Link from "next/link";
import { Button, Card, Heading, HStack, Section, Text, VStack } from "@astryxdesign/core";
import SiteFooter from "@/components/site-footer";

export default function NotFound() {
  return (
    <VStack gap={0}>
      <Section padding={6}>
        <VStack gap={4} style={{ maxWidth: 860, margin: "0 auto", width: "100%", minHeight: "60vh", justifyContent: "center" }}>
          <Card padding={5}>
            <VStack gap={4}>
              <Text type="supporting" color="secondary">ARTHSUTRA</Text>
              <Heading level={1}>404 — Page Not Found</Heading>
              <Text type="body" color="secondary" style={{ maxWidth: 640 }}>
                The page you’re looking for doesn’t exist or may have moved. You can head back home or jump straight into the calculators.
              </Text>
              <HStack gap={2} wrap="wrap">
                <Link href="/" style={{ textDecoration: "none" }}>
                  <Button label="Back to Home" variant="primary" />
                </Link>
                <Link href="/#calculator" style={{ textDecoration: "none" }}>
                  <Button label="Open Calculators" variant="secondary" />
                </Link>
              </HStack>
            </VStack>
          </Card>
        </VStack>
      </Section>
      <SiteFooter />
    </VStack>
  );
}
