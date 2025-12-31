import { z } from 'zod';

// Base email validation (reusable)
const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Please enter a valid email address')
  .max(254, 'Email is too long') // RFC 5321
  .toLowerCase() // Normalize to lowercase
  .trim();

// Subscribe schema
export const subscribeSchema = z.object({
  email: emailSchema,
});

// Unsubscribe schema (uses same email validation)
export const unsubscribeSchema = z.object({
  email: emailSchema,
});

// Infer TypeScript type from Zod schema
export type SubscribeInput = z.infer<typeof subscribeSchema>;

// API Response types
export type SubscribeSuccessResponse = {
  success: true;
  message: string;
};

export type SubscribeErrorResponse = {
  success: false;
  error: string;
  code?: 'INVALID_EMAIL' | 'SERVER_ERROR';
};

export type SubscribeResponse = SubscribeSuccessResponse | SubscribeErrorResponse;
