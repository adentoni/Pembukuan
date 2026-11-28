"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DEMO_SESSION_KEY } from "@/lib/demo-session";

export default function GoogleLoginCompletePage() {
  const router = useRouter();

  useEffect(() => {
    try {
      sessionStorage.setItem(DEMO_SESSION_KEY, "true");
      router.replace("/dashboard");
    } catch {
      router.replace("/?googleError=session_storage");
    }
  }, [router]);

  return (
    <main className="login-theme flex min-h-screen items-center justify-center px-4">
      <p role="status" className="text-sm font-medium text-slate-600">
        Menyelesaikan login Google...
      </p>
    </main>
  );
}
