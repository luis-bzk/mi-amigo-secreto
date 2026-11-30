import { z } from 'zod';

// Public variables (inlined into the client bundle). Each one must be read with its full
// literal name (process.env.NEXT_PUBLIC_X) so Next.js can inline it at build time.
const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url().refine((value) => !value.includes('/rest/v1'), {
    message: 'Use only the project URL (https://<ref>.supabase.co), without /rest/v1',
  }),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: z.url(),
});

const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

if (!parsed.success) {
  throw new Error(
    `Invalid public environment variables. Check .env.local:\n${z.prettifyError(parsed.error)}`,
  );
}

export const publicEnv = parsed.data;
