import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { admin } from 'better-auth/plugins';
import { BETTER_AUTH_SECRET, BETTER_AUTH_URL, SPA_ORIGIN } from '#config';
import { db } from '#db';

export const auth = betterAuth({
  baseURL: BETTER_AUTH_URL,
  secret: BETTER_AUTH_SECRET,
  // The SPA calls the API through its own origin (Vite proxy, Render rewrite)
  trustedOrigins: [SPA_ORIGIN],
  database: mongodbAdapter(db),
  emailAndPassword: { enabled: true },
  plugins: [admin()]
});
