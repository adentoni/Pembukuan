import { randomBytes } from "node:crypto";
import { OAuth2Client } from "google-auth-library";
import { NextResponse } from "next/server";

const STATE_COOKIE = "pembukuan_google_oauth_state";
const CALLBACK_PATH = "/api/auth/google/callback";

export async function GET(request: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    const loginUrl = new URL("/", request.url);
    loginUrl.searchParams.set("googleError", "configuration");
    return NextResponse.redirect(loginUrl);
  }

  const redirectUri = new URL(CALLBACK_PATH, request.url).toString();
  const state = randomBytes(32).toString("hex");
  const client = new OAuth2Client(clientId, clientSecret, redirectUri);
  const authorizationUrl = client.generateAuthUrl({
    access_type: "online",
    prompt: "select_account",
    scope: ["openid", "email", "profile"],
    state,
  });

  const response = NextResponse.redirect(authorizationUrl);
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    maxAge: 600,
    path: CALLBACK_PATH,
    sameSite: "lax",
    secure: new URL(request.url).protocol === "https:",
  });
  return response;
}
