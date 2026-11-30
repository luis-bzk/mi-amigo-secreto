import 'server-only';
import { z } from 'zod';

// Server-only secrets. Importing this file from a Client Component fails the build.
const serverEnvSchema = z.object({
  SUPABASE_SECRET_KEY: z.string().min(1),
  CRON_SECRET: z.string().min(32, 'CRON_SECRET must be at least 32 characters'),
  // Optional until phase 11: without it the app works, it just sends no emails.
  RESEND_API_KEY: z
    .string()
    .optional()
    .transform((value) => value || undefined),
  EMAIL_FROM: z
    .string()
    .optional()
    .transform((value) => value || undefined),
});

const parsed = serverEnvSchema.safeParse({
  SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
  CRON_SECRET: process.env.CRON_SECRET,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  EMAIL_FROM: process.env.EMAIL_FROM,
});

if (!parsed.success) {
  throw new Error(
    `Invalid server environment variables. Check .env.local:\n${z.prettifyError(parsed.error)}`,
  );
}

export const serverEnv = parsed.data;
