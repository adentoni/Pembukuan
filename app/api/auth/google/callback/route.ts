import { OAuth2Client } from "google-auth-library";
import { NextResponse } from "next/server";

const STATE_COOKIE = "pembukuan_google_oauth_state";
const CALLBACK_PATH = "/api/auth/google/callback";

function redirectToLogin(request: Request, error: string) {
  const loginUrl = new URL("/", request.url);
  loginUrl.searchParams.set("googleError", error);
  const response = NextResponse.redirect(loginUrl);
  response.cookies.set(STATE_COOKIE, "", {
    httpOnly: true,
    maxAge: 0,
    path: CALLBACK_PATH,
    sameSite: "lax",
    secure: new URL(request.url).protocol === "https:",
  });
  return response;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.has("error")) {
    return redirectToLogin(request, "cancelled");
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expectedState = request.headers
    .get("cookie")
    ?.split("; ")
    .find((cookie) => cookie.startsWith(`${STATE_COOKIE}=`))
    ?.slice(STATE_COOKIE.length + 1);

  if (!state || !expectedState || state !== expectedState) {
    return redirectToLogin(request, "state");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const allowedEmails = (process.env.GOOGLE_ALLOWED_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  if (!code || !clientId || !clientSecret || allowedEmails.length === 0) {
    return redirectToLogin(request, "configuration");
  }

  try {
    const redirectUri = new URL(CALLBACK_PATH, request.url).toString();
    const client = new OAuth2Client(clientId, clientSecret, redirectUri);
    const { tokens } = await client.getToken(code);

    if (!tokens.id_token) {
      return redirectToLogin(request, "failed");
    }

    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: clientId,
    });
    const payload = ticket.getPayload();
    const email = payload?.email?.toLowerCase();

    if (!email || payload?.email_verified !== true) {
      return redirectToLogin(request, "failed");
    }

    if (!allowedEmails.includes(email)) {
      return redirectToLogin(request, "not_allowed");
    }

    const response = NextResponse.redirect(
      new URL("/auth/google/complete", request.url),
    );
    response.cookies.set(STATE_COOKIE, "", {
      httpOnly: true,
      maxAge: 0,
      path: CALLBACK_PATH,
      sameSite: "lax",
      secure: new URL(request.url).protocol === "https:",
    });
    return response;
  } catch {
    return redirectToLogin(request, "failed");
  }
}
