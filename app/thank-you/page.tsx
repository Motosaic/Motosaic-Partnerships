import Image from "next/image";
import Link from "next/link";

export default function ThankYou() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <Image src="/logos/hero-shelby.png" alt="Motosaic" width={120} height={120} />
      <h1 className="mt-6 text-4xl font-black tracking-tight">You&apos;re in.</h1>
      <p className="mt-4 max-w-md text-[var(--color-muted)]">
        Thanks for partnering with Motosaic. We&apos;ll be in touch the next time a client matches your inventory and area.
      </p>
      <Link href="/" className="mt-8 text-sm uppercase tracking-widest text-[var(--color-accent)] font-bold">← Back home</Link>
    </main>
  );
}
