# Email Subscription Module

A secure, production-ready email subscription/unsubscribe infrastructure for Next.js applications using Resend.

## Features

- **Subscribe API** (`/api/subscribe`) - Add emails to your Resend audience
- **Unsubscribe API** (`/api/unsubscribe`) - Secure two-step unsubscribe flow
- **HMAC-signed tokens** - Cryptographically secure unsubscribe links
- **Rate limiting** - Per-IP and per-email rate limiting
- **Generic responses** - Prevents email enumeration attacks
- **React Email templates** - Customizable welcome and confirmation emails
- **React hook** - Easy frontend integration with `useSubscribe()`

## Security Features

1. **No email enumeration** - Generic success responses for all cases
2. **HMAC-SHA256 tokens** - Signed unsubscribe links with expiration
3. **Two-step unsubscribe** - Confirmation email if no valid token
4. **Dual-layer rate limiting** - Protects against abuse
5. **Timing-safe comparison** - Prevents timing attacks on tokens

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Required variables:
- `RESEND_API_KEY` - Your Resend API key
- `RESEND_AUDIENCE_ID` - Your Resend audience ID
- `UNSUBSCRIBE_SECRET` - Random secret for token signing

Generate a secure secret:
```bash
openssl rand -base64 32
```

### 3. Customize email templates

Edit the files in `emails/` to match your branding:
- `emails/WelcomeEmail.tsx` - Sent when users subscribe
- `emails/ConfirmUnsubscribeEmail.tsx` - Sent for unsubscribe confirmation

### 4. Customize the unsubscribe page

Edit `app/unsubscribe/page.tsx` to update:
- `BRAND_NAME` - Your app name
- `HOME_LINK` - Link back to your homepage
- CSS variables to match your design system

## Usage

### Frontend Integration

Use the `useSubscribe` hook in your components:

```tsx
import { useSubscribe } from '@/hooks/useSubscribe';

function SubscribeForm() {
  const { email, setEmail, isLoading, error, success, successMessage, submitEmail } = useSubscribe();

  return (
    <form onSubmit={(e) => { e.preventDefault(); submitEmail(); }}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        disabled={isLoading}
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Subscribing...' : 'Subscribe'}
      </button>
      {error && <p className="error">{error}</p>}
      {success && <p className="success">{successMessage}</p>}
    </form>
  );
}
```

### API Endpoints

**POST /api/subscribe**
```json
{ "email": "user@example.com" }
```

**POST /api/unsubscribe**
```json
{
  "email": "user@example.com",
  "token": "optional-hmac-token",
  "ts": 1234567890
}
```

## File Structure

```
email-subscription-module/
├── app/
│   ├── api/
│   │   ├── subscribe/route.ts    # Subscribe endpoint
│   │   └── unsubscribe/route.ts  # Unsubscribe endpoint
│   └── unsubscribe/page.tsx      # Unsubscribe UI page
├── emails/
│   ├── WelcomeEmail.tsx          # Welcome email template
│   ├── ConfirmUnsubscribeEmail.tsx
│   └── index.ts
├── hooks/
│   ├── useSubscribe.ts           # React hook for subscription
│   └── index.ts
├── lib/
│   ├── security/
│   │   ├── rateLimit.ts          # In-memory rate limiter
│   │   ├── request.ts            # IP extraction utilities
│   │   ├── unsubscribeToken.ts   # HMAC token generation/verification
│   │   └── index.ts
│   └── validations/
│       ├── subscription.ts       # Zod schemas
│       └── index.ts
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

## Customization

### Email Templates

The email templates accept customizable props:

```tsx
WelcomeEmail({
  email,
  baseUrl,
  unsubscribeToken,
  unsubscribeTimestamp,
  // Customizable
  brandName: 'My App',
  brandColor: '#3b82f6',
  previewText: 'Welcome!',
  headingText: '> Welcome aboard!',
  bodyText: 'Thanks for subscribing...',
  footerText: 'You received this because...',
})
```

### Rate Limits

Adjust rate limits in the API routes:
- IP limit: `rateLimit('subscribe:ip:${ip}', 10, 10 * 60 * 1000)` (10 requests per 10 min)
- Email limit: `rateLimit('subscribe:email:${email}', 3, 60 * 60 * 1000)` (3 per hour)

### Token Expiration

Set `UNSUBSCRIBE_TOKEN_TTL_HOURS` in your environment (default: 24 hours)

## Integration into Existing Projects

1. Copy the relevant folders into your project
2. Adjust import paths (e.g., `@/lib/...` to match your setup)
3. Add required dependencies to your `package.json`
4. Set up environment variables
5. Customize templates and styling

## Preview Emails Locally

```bash
npm run email:dev
```

This opens a browser preview of your email templates.

## License

MIT
