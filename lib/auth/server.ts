import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";

const baseUrl = process.env.NEON_AUTH_BASE_URL?.trim();
const secret = process.env.NEON_AUTH_COOKIE_SECRET;

export const auth = baseUrl && secret && secret.length >= 32
  ? createNeonAuth({ baseUrl, cookies: { secret } })
  : null;
