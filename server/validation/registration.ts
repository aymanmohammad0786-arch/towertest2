import { z } from 'zod';

export const MAX_BODY_BYTES = 10 * 1024; // 10 KB strict limit

// Disallow ASCII control characters (except normal newlines/tabs where appropriate)
const NO_CONTROL_CHARS = /^[^\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]*$/;
const PHONE_REGEX = /^[+0-9()\-\s]*$/;

export function createRegistrationSchema(minFloor: number, maxFloor: number) {
  return z
    .object({
      floor: z.number().int().min(minFloor).max(maxFloor),
      fullName: z
        .string()
        .trim()
        .min(2, 'Full name must be at least 2 characters.')
        .max(120, 'Full name must be at most 120 characters.')
        .regex(NO_CONTROL_CHARS, 'Full name contains invalid characters.'),
      email: z
        .string()
        .trim()
        .email('Please enter a valid email address.')
        .max(200, 'Email address is too long.')
        .regex(NO_CONTROL_CHARS, 'Email contains invalid characters.'),
      phone: z
        .string()
        .trim()
        .max(32, 'Phone number must be at most 32 characters.')
        .regex(PHONE_REGEX, 'Phone number contains invalid characters.')
        .optional()
        .or(z.literal('')),
      comments: z
        .string()
        .trim()
        .max(500, 'Comments must be at most 500 characters.')
        .regex(NO_CONTROL_CHARS, 'Comments contain invalid characters.')
        .optional()
        .or(z.literal('')),
      consent: z.literal(true, {
        message: 'Consent is required to submit an expression of interest.',
      }),
      website: z.string().max(200).optional().default(''),
      turnstileToken: z.string().max(2048).optional().default(''),
    })
    .strict();
}

export type RegistrationPayload = z.infer<ReturnType<typeof createRegistrationSchema>>;
