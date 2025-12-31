import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { unsubscribeSchema } from '@/lib/validations/subscription';
import { cleanupRateLimitStore, rateLimit } from '@/lib/security/rateLimit';
import { getClientIp, getRequestOrigin } from '@/lib/security/request';
import { createUnsubscribeToken, getTokenTtlMs, verifyUnsubscribeToken } from '@/lib/security/unsubscribeToken';
import { ConfirmUnsubscribeEmail } from '@/emails/ConfirmUnsubscribeEmail';

// Lazy initialization for Resend client
let resendClient: Resend | null = null;

function getResend(): Resend {
  if (!resendClient) {
    if (!process.env.RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY is not set in environment variables');
    }
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return resendClient;
}

function getAudienceId(): string {
  const audienceId = process.env.RESEND_AUDIENCE_ID;
  if (!audienceId) {
    throw new Error('RESEND_AUDIENCE_ID is not set in environment variables');
  }
  return audienceId;
}

function getEmailConfig() {
  return {
    fromEmail: process.env.FROM_EMAIL || 'onboarding@resend.dev',
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL,
    unsubscribeEmailSubject: process.env.UNSUBSCRIBE_EMAIL_SUBJECT || 'Confirm your unsubscribe request',
  };
}

export async function POST(request: NextRequest) {
  try {
    cleanupRateLimitStore();
    const ip = getClientIp(request);
    const ipLimit = rateLimit(`unsubscribe:ip:${ip}`, 8, 10 * 60 * 1000);

    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too many requests. Please try again later.',
        },
        { status: 429 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validationResult = unsubscribeSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid email address',
        },
        { status: 400 }
      );
    }

    const { email } = validationResult.data;
    const token = typeof body?.token === 'string' ? body.token : undefined;
    const timestamp = typeof body?.ts === 'number' ? body.ts : undefined;
    const resend = getResend();
    const audienceId = getAudienceId();
    const emailConfig = getEmailConfig();
    const baseUrl = emailConfig.baseUrl || getRequestOrigin(request);

    const contactResponse = await resend.contacts.get({ email, audienceId });
    if (contactResponse.error) {
      const errorMessage = contactResponse.error.message?.toLowerCase() || '';
      const isNotFound = errorMessage.includes('not found') || errorMessage.includes('missing');
      if (!isNotFound) {
        console.error('Failed to lookup contact for unsubscribe:', contactResponse.error);
        return NextResponse.json(
          {
            success: false,
            error: 'An unexpected error occurred. Please try again.',
          },
          { status: 500 }
        );
      }
    }

    const contact = contactResponse.data ?? null;

    // Handle not found (never subscribed or already removed)
    if (!contact) {
      return NextResponse.json(
        {
          success: true,
          message: 'If this email is subscribed, you will receive a confirmation message shortly.',
        },
        { status: 200 }
      );
    }

    const tokenIsValid =
      typeof token === 'string' &&
      typeof timestamp === 'number' &&
      Date.now() - timestamp <= getTokenTtlMs() &&
      verifyUnsubscribeToken(email, timestamp, token);

    if (!tokenIsValid) {
      const emailLimit = rateLimit(`unsubscribe:email:${email}`, 3, 60 * 60 * 1000);
      if (!emailLimit.allowed) {
        return NextResponse.json(
          {
            success: true,
            message: 'Check your email to confirm your unsubscribe request.',
          },
          { status: 200 }
        );
      }

      const confirmationTimestamp = Date.now();
      const confirmationToken = createUnsubscribeToken(email, confirmationTimestamp);

      await resend.emails.send({
        from: emailConfig.fromEmail,
        to: email,
        subject: emailConfig.unsubscribeEmailSubject,
        react: ConfirmUnsubscribeEmail({
          email,
          baseUrl,
          unsubscribeToken: confirmationToken,
          unsubscribeTimestamp: confirmationTimestamp,
        }),
      });

      return NextResponse.json(
        {
          success: true,
          message: 'Check your email to confirm your unsubscribe request.',
        },
        { status: 200 }
      );
    }

    // 1. Mark contact as unsubscribed
    const updateResult = await resend.contacts.update({
      id: contact.id,
      audienceId,
      unsubscribed: true,
    });

    if (updateResult.error) {
      console.error('Failed to mark contact as unsubscribed:', updateResult.error);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to unsubscribe. Please try again.',
        },
        { status: 500 }
      );
    }

    // 2. Wait to avoid Resend rate limit (2 req/sec)
    await new Promise((resolve) => setTimeout(resolve, 2100));

    // 3. Remove contact from audience
    const removeResult = await resend.contacts.remove({
      id: contact.id,
      audienceId,
    });

    if (removeResult.error) {
      console.error('Failed to remove contact from audience:', removeResult.error);
      // Don't fail the request - contact is already marked unsubscribed
    }

    return NextResponse.json(
      {
        success: true,
        message: 'You have been unsubscribed from the mailing list.',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Unexpected error in unsubscribe API:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred. Please try again.',
      },
      { status: 500 }
    );
  }
}
