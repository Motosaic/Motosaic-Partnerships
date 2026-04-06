import Image from "next/image";
import PartnerForm from "@/components/PartnerForm";

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="px-6 md:px-10 py-6 border-b border-[var(--color-border)]">
        <Image src="/logos/lockup-shelby.png" alt="Motosaic" width={200} height={48} priority />
      </header>

      <section className="px-6 md:px-10 pt-16 pb-10 max-w-3xl mx-auto">
        <p className="uppercase tracking-[0.2em] text-xs text-[var(--color-accent)] font-bold">Dealer Partnerships</p>
        <h1 className="mt-3 text-4xl md:text-5xl font-black tracking-tight leading-[1.05]">
          Become a Motosaic Partner.
        </h1>
        <p className="mt-5 text-[var(--color-muted)] text-lg leading-relaxed">
          We connect serious buyers with the right dealerships across the country. Tell us a bit about your store and we&apos;ll reach out the moment a client surfaces in your area for a brand you carry.
        </p>
      </section>

      <section className="px-6 md:px-10 pb-24 max-w-3xl mx-auto">
        <PartnerForm />
      </section>

      <footer className="px-6 md:px-10 py-10 border-t border-[var(--color-border)] text-center">
        <Image src="/logos/lockup-white.png" alt="Motosaic" width={140} height={32} className="mx-auto opacity-70" />
        <p className="text-xs text-[var(--color-muted)] mt-4">© {new Date().getFullYear()} Motosaic. All rights reserved.</p>
      </footer>
    </main>
  );
}
