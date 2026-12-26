import { auth } from "@/lib/auth/server";

function unavailable() {
  return Response.json({ message: "Sign-in is unavailable." }, { status: 503 });
}

const handler = auth?.handler();

export const GET = handler?.GET ?? unavailable;
export const POST = handler?.POST ?? unavailable;
export const PUT = handler?.PUT ?? unavailable;
export const PATCH = handler?.PATCH ?? unavailable;
export const DELETE = handler?.DELETE ?? unavailable;
