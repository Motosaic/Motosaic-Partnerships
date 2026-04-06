"use client";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  async function signIn() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
  }
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6">
      <Image src="/logos/lockup-shelby.png" alt="Motosaic" width={220} height={52} />
      <h1 className="mt-8 text-2xl font-bold">Admin sign-in</h1>
      <p className="text-[var(--color-muted)] text-sm mt-2">Authorized Motosaic team only.</p>
      <button
        onClick={signIn}
        className="mt-8 bg-white text-black font-bold px-6 py-3 rounded-xl text-sm uppercase tracking-wide"
      >
        Continue with Google
      </button>
    </main>
  );
}
