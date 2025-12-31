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

interface WelcomeEmailProps {
  email: string;
  baseUrl: string;
  unsubscribeToken: string;
  unsubscribeTimestamp: number;
  // Customizable props (with defaults)
  brandName?: string;
  brandColor?: string;
  previewText?: string;
  headingText?: string;
  bodyText?: string;
  footerText?: string;
}

export const WelcomeEmail = ({
  email,
  baseUrl,
  unsubscribeToken,
  unsubscribeTimestamp,
  // Defaults - customize these for your project
  brandName = 'Your App',
  brandColor = '#3b82f6',
  previewText = 'Welcome to our mailing list!',
  headingText = '> Welcome aboard!',
  bodyText = 'Thanks for subscribing! We\'ll keep you updated with the latest news and updates.',
  footerText = 'You received this email because you subscribed to our mailing list.',
}: WelcomeEmailProps) => {
  const unsubscribeUrl = `${baseUrl}/unsubscribe?email=${encodeURIComponent(email)}&token=${encodeURIComponent(
    unsubscribeToken
  )}&ts=${unsubscribeTimestamp}`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section>
            <Text style={{ ...logo, color: brandColor }}>
              {brandName} <span style={{ ...pulseDot, color: brandColor }}>●</span>
            </Text>
          </Section>

          <Hr style={divider} />

          {/* Main content */}
          <Section style={content}>
            <Heading style={h1}>{headingText}</Heading>

            <Text style={text}>
              Thanks for joining! We&apos;ve added{' '}
              <strong style={highlight}>{email}</strong> to our list.
            </Text>

            <Text style={text}>{bodyText}</Text>

            <Section style={terminalBox}>
              <Text style={terminalText}>$ status --subscription</Text>
              <Text style={terminalOutput}>[INFO] You&apos;re subscribed</Text>
              <Text style={terminalOutput}>[INFO] We&apos;ll notify you with updates</Text>
              <Text style={terminalCursor}>_</Text>
            </Section>
          </Section>

          <Hr style={divider} />

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerTextStyle}>{brandName}</Text>
            <Text style={footerSubtext}>{footerText}</Text>
            <Text style={unsubscribeTextStyle}>
              <Link href={unsubscribeUrl} style={unsubscribeLink}>
                Unsubscribe
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

// Styles - dark terminal theme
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
  padding: '0',
};

const h1 = {
  margin: '0 0 24px',
  fontSize: '24px',
  fontWeight: '500',
  color: '#d1d5db',
  lineHeight: '1.4',
};

const text = {
  margin: '0 0 16px',
  fontSize: '14px',
  lineHeight: '1.6',
  color: '#9ca3af',
};

const highlight = {
  color: '#60a5fa',
};

const terminalBox = {
  backgroundColor: '#111827',
  border: '1px solid #1f2937',
  padding: '20px',
  margin: '24px 0',
  borderRadius: '4px',
};

const terminalText = {
  margin: '0 0 12px',
  fontSize: '14px',
  color: '#d1d5db',
};

const terminalOutput = {
  margin: '0 0 8px',
  fontSize: '14px',
  color: '#60a5fa',
  paddingLeft: '16px',
};

const terminalCursor = {
  margin: '12px 0 0',
  fontSize: '14px',
  color: '#60a5fa',
};

const footer = {
  marginTop: '32px',
};

const footerTextStyle = {
  margin: '0 0 8px',
  fontSize: '12px',
  color: '#6b7280',
  textAlign: 'center' as const,
};

const footerSubtext = {
  margin: '0',
  fontSize: '11px',
  color: '#6b7280',
  textAlign: 'center' as const,
  lineHeight: '1.5',
};

const unsubscribeTextStyle = {
  margin: '16px 0 0',
  fontSize: '11px',
  textAlign: 'center' as const,
};

const unsubscribeLink = {
  color: '#6b7280',
  textDecoration: 'underline',
};

export default WelcomeEmail;
