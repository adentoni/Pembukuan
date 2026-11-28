import { NextResponse } from "next/server";

type LoginPayload = {
  username?: unknown;
  password?: unknown;
};

export async function POST(request: Request) {
  const demoUsername = process.env.DEMO_LOGIN_USERNAME;
  const demoPassword = process.env.DEMO_LOGIN_PASSWORD;

  if (!demoUsername || !demoPassword) {
    return NextResponse.json(
      { error: "Konfigurasi login demo belum tersedia." },
      { status: 503 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  if (typeof payload !== "object" || payload === null) {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  const { username, password } = payload as LoginPayload;
  if (typeof username !== "string" || typeof password !== "string") {
    return NextResponse.json({ error: "Username dan kata sandi wajib diisi." }, { status: 400 });
  }

  if (
    username.trim().toLowerCase() !== demoUsername.trim().toLowerCase() ||
    password !== demoPassword
  ) {
    return NextResponse.json(
      { error: "Username atau kata sandi tidak sesuai." },
      { status: 401 },
    );
  }

  return NextResponse.json({
    message: "Login demo berhasil. Autentikasi permanen dan dashboard belum dibuat.",
  });
}
