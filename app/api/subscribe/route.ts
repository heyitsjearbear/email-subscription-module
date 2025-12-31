import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { subscribeSchema, SubscribeResponse } from '@/lib/validations/subscription';
import { WelcomeEmail } from '@/emails/WelcomeEmail';
import { cleanupRateLimitStore, rateLimit } from '@/lib/security/rateLimit';
import { getClientIp, getRequestOrigin } from '@/lib/security/request';
import { createUnsubscribeToken } from '@/lib/security/unsubscribeToken';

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

function getConfig() {
  const audienceId = process.env.RESEND_AUDIENCE_ID;
  if (!audienceId) {
    throw new Error('RESEND_AUDIENCE_ID is not set in environment variables');
  }
  return {
    audienceId,
    fromEmail: process.env.FROM_EMAIL || 'onboarding@resend.dev',
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL,
    // Customize these for your project
    emailSubject: process.env.WELCOME_EMAIL_SUBJECT || 'Welcome to our mailing list!',
  };
}

export async function POST(request: NextRequest): Promise<NextResponse<SubscribeResponse>> {
  try {
    cleanupRateLimitStore();
    const ip = getClientIp(request);
    const ipLimit = rateLimit(`subscribe:ip:${ip}`, 10, 10 * 60 * 1000);

    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too many requests. Please try again later.',
          code: 'SERVER_ERROR',
        },
        { status: 429 }
      );
    }

    // 1. Parse and validate request body
    const body = await request.json();
    const validationResult = subscribeSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResult.error.issues[0]?.message || 'Invalid email address',
          code: 'INVALID_EMAIL',
        },
        { status: 400 }
      );
    }

    const { email } = validationResult.data;
    const resend = getResend();
    const config = getConfig();
    const emailLimit = rateLimit(`subscribe:email:${email}`, 3, 60 * 60 * 1000);

    if (!emailLimit.allowed) {
      return NextResponse.json(
        {
          success: true,
          message: 'If this email is eligible, you will receive a confirmation email shortly.',
        },
        { status: 200 }
      );
    }

    // 2. Add contact to Resend Audience (delay to avoid rate limit)
    await new Promise((resolve) => setTimeout(resolve, 600));

    const contactResult = await resend.contacts.create({
      email,
      audienceId: config.audienceId,
    });

    // Check for errors in the response (Resend SDK returns { data, error })
    if (contactResult.error) {
      console.error('Resend contact creation error:', contactResult.error);

      const errorMessage = contactResult.error.message?.toLowerCase() || '';
      const isDuplicate =
        errorMessage.includes('already exists') ||
        errorMessage.includes('contact_exists') ||
        errorMessage.includes('duplicate');

      if (isDuplicate) {
        return NextResponse.json(
          {
            success: true,
            message: 'If this email is eligible, you will receive a confirmation email shortly.',
          },
          { status: 200 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error: 'Failed to add email to list. Please try again.',
          code: 'SERVER_ERROR',
        },
        { status: 500 }
      );
    }

    // 3. Send welcome email (with delay to avoid Resend rate limit)
    await new Promise((resolve) => setTimeout(resolve, 600));

    const baseUrl = config.baseUrl || getRequestOrigin(request);
    const unsubscribeTimestamp = Date.now();
    const unsubscribeToken = createUnsubscribeToken(email, unsubscribeTimestamp);

    const emailResult = await resend.emails.send({
      from: config.fromEmail,
      to: email,
      subject: config.emailSubject,
      react: WelcomeEmail({
        email,
        baseUrl,
        unsubscribeToken,
        unsubscribeTimestamp,
      }),
    });

    if (emailResult.error) {
      console.error('Welcome email send error:', emailResult.error);
      // Contact was added, but email failed - still return success
    }

    // 4. Success response
    return NextResponse.json(
      {
        success: true,
        message: 'If this email is eligible, you will receive a confirmation email shortly.',
      },
      { status: 201 }
    );

  } catch (error) {
    // Catch-all error handler
    console.error('Unexpected error in subscribe API:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred. Please try again.',
        code: 'SERVER_ERROR',
      },
      { status: 500 }
    );
  }
}

// Explicitly disable other HTTP methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}
