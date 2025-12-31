import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
  Hr,
} from '@react-email/components';
import * as React from 'react';

interface ConfirmUnsubscribeEmailProps {
  email: string;
  baseUrl: string;
  unsubscribeToken: string;
  unsubscribeTimestamp: number;
  // Customizable props (with defaults)
  brandName?: string;
  brandColor?: string;
}

export const ConfirmUnsubscribeEmail = ({
  email,
  baseUrl,
  unsubscribeToken,
  unsubscribeTimestamp,
  brandName = 'Your App',
  brandColor = '#3b82f6',
}: ConfirmUnsubscribeEmailProps) => {
  const confirmUrl = `${baseUrl}/unsubscribe?email=${encodeURIComponent(email)}&token=${encodeURIComponent(
    unsubscribeToken
  )}&ts=${unsubscribeTimestamp}`;

  return (
    <Html>
      <Head />
      <Preview>Confirm your unsubscribe request</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section>
            <Text style={{ ...logo, color: brandColor }}>
              {brandName} <span style={{ ...pulseDot, color: brandColor }}>●</span>
            </Text>
          </Section>

          <Hr style={divider} />

          <Section style={content}>
            <Heading style={h1}>{'>'} Confirm unsubscribe</Heading>

            <Text style={text}>
              We received a request to unsubscribe <strong style={highlight}>{email}</strong> from
              our updates.
            </Text>

            <Text style={text}>
              If you made this request, click the button below to confirm. If you didn&apos;t request
              this, you can ignore this email and you will remain subscribed.
            </Text>

            <Section style={terminalBox}>
              <Text style={terminalText}>$ unsubscribe --confirm</Text>
              <Text style={terminalOutput}>[ACTION] Confirming removal from list...</Text>
              <Text style={terminalCursor}>_</Text>
            </Section>

            <Text style={ctaText}>
              <Link href={confirmUrl} style={{ ...ctaLink, backgroundColor: brandColor }}>
                Confirm unsubscribe
              </Link>
            </Text>
          </Section>

          <Hr style={divider} />

          <Section style={footer}>
            <Text style={footerText}>{brandName}</Text>
            <Text style={footerSubtext}>
              This link expires in 24 hours for your security.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

const main = {
  backgroundColor: '#0b0e11',
  fontFamily: '"JetBrains Mono", "Courier New", Courier, monospace',
};

const container = {
  margin: '0 auto',
  padding: '40px 20px',
  maxWidth: '600px',
};

const logo = {
  margin: '0 0 24px',
  fontSize: '20px',
  fontWeight: '500',
};

const pulseDot = {
  fontSize: '16px',
  marginLeft: '8px',
};

const divider = {
  borderColor: '#1f2937',
  margin: '24px 0',
};

const content = {
  padding: '0 0 20px',
};

const h1 = {
  color: '#f3f4f6',
  fontSize: '24px',
  fontWeight: '600',
  margin: '0 0 20px',
};

const text = {
  color: '#d1d5db',
  fontSize: '14px',
  lineHeight: '22px',
};

const highlight = {
  color: '#e5e7eb',
};

const terminalBox = {
  backgroundColor: '#0f172a',
  border: '1px solid #1f2937',
  borderRadius: '8px',
  padding: '16px',
  margin: '20px 0',
};

const terminalText = {
  color: '#93c5fd',
  fontSize: '14px',
  margin: '0 0 6px',
};

const terminalOutput = {
  color: '#a7f3d0',
  fontSize: '13px',
  margin: '0',
};

const terminalCursor = {
  color: '#fbbf24',
  fontSize: '12px',
  margin: '6px 0 0',
};

const ctaText = {
  margin: '16px 0 0',
};

const ctaLink = {
  display: 'inline-block',
  color: '#0b0e11',
  padding: '10px 16px',
  borderRadius: '6px',
  textDecoration: 'none',
  fontWeight: '600',
};

const footer = {
  textAlign: 'center' as const,
};

const footerText = {
  color: '#94a3b8',
  fontSize: '12px',
};

const footerSubtext = {
  color: '#6b7280',
  fontSize: '12px',
  marginTop: '8px',
};

export default ConfirmUnsubscribeEmail;
