import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import PartnersTable from "@/components/PartnersTable";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: partners, error } = await supabase
    .from("partners")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen">
      <header className="px-6 md:px-10 py-5 border-b border-[var(--color-border)] flex items-center justify-between">
        <Image src="/logos/lockup-shelby.png" alt="Motosaic" width={170} height={40} />
        <div className="flex items-center gap-4 text-sm">
          <span className="text-[var(--color-muted)] hidden md:inline">{user.email}</span>
          <form action="/auth/signout" method="post">
            <button className="text-[var(--color-muted)] hover:text-[var(--color-text)]">Sign out</button>
          </form>
        </div>
      </header>
      <section className="px-6 md:px-10 py-8">
        <h1 className="text-3xl font-black tracking-tight">Partner Database</h1>
        <p className="text-[var(--color-muted)] text-sm mt-1">Search, filter, and export your dealer partners.</p>
        <div className="mt-6">
          {error ? (
            <p className="text-[var(--color-accent)]">
              Couldn&apos;t load partners: {error.message}. Make sure your email is in the <code>admins</code> table in Supabase.
            </p>
          ) : (
            <PartnersTable partners={(partners as any) || []} />
          )}
        </div>
      </section>
    </main>
  );
}
