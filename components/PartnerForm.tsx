"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { partnerSchema, type PartnerInput } from "@/lib/schema";
import { BRANDS } from "@/lib/brands";
import { US_STATES } from "@/lib/states";

export default function PartnerForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register, handleSubmit, watch, setValue, formState: { errors },
  } = useForm<PartnerInput>({
    resolver: zodResolver(partnerSchema),
    defaultValues: { brands: [], ships_out_of_state: false, wants_pricing_deals: false },
  });
  const selectedBrands = watch("brands") || [];
  const [brandQuery, setBrandQuery] = useState("");
  const filteredBrands = BRANDS.filter(b =>
    b.toLowerCase().includes(brandQuery.toLowerCase())
  );
  function toggleBrand(b: string) {
    const next = selectedBrands.includes(b)
      ? selectedBrands.filter(x => x !== b)
      : [...selectedBrands, b];
    setValue("brands", next, { shouldValidate: true });
  }

  async function onSubmit(data: PartnerInput) {
    setSubmitting(true); setServerError(null);
    const res = await fetch("/api/partners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setSubmitting(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setServerError(typeof j.error === "string" ? j.error : "Submission failed. Please try again.");
      return;
    }
    router.push("/thank-you");
  }

  const Section = ({ title, desc, children }: any) => (
    <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 md:p-8">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      {desc && <p className="text-sm text-[var(--color-muted)] mt-1">{desc}</p>}
      <div className="grid gap-4 md:grid-cols-2 mt-5">{children}</div>
    </section>
  );
  const Field = ({ label, children, error, full }: any) => (
    <div className={full ? "md:col-span-2" : ""}>
      <label className="block mb-1.5">{label}</label>
      {children}
      {error && <p className="text-[var(--color-accent)] text-xs mt-1">{error}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6">
      {/* Honeypot */}
      <input type="text" {...register("website")} className="hidden" tabIndex={-1} autoComplete="off" />

      <Section title="About you" desc="The basics so we know who to contact.">
        <Field label="First name" error={errors.first_name?.message}><input {...register("first_name")} /></Field>
        <Field label="Last name" error={errors.last_name?.message}><input {...register("last_name")} /></Field>
        <Field label="Role" error={errors.role?.message}>
          <select {...register("role")} defaultValue="">
            <option value="" disabled>Select…</option>
            <option>GM</option><option>Sales Manager</option><option>Salesperson</option><option>Owner</option><option>Other</option>
          </select>
        </Field>
        <Field label="Dealership name" error={errors.dealership_name?.message}><input {...register("dealership_name")} /></Field>
        <Field label="Email" error={errors.email?.message}><input type="email" {...register("email")} /></Field>
        <Field label="Phone" error={errors.phone?.message}><input type="tel" {...register("phone")} /></Field>
      </Section>

      <Section title="Location" desc="So we can match you with clients in your area.">
        <Field label="Address line 1" full><input {...register("address_line1")} /></Field>
        <Field label="Address line 2 (optional)" full><input {...register("address_line2")} /></Field>
        <Field label="City" error={errors.city?.message}><input {...register("city")} /></Field>
        <Field label="State" error={errors.state?.message}>
          <select {...register("state")} defaultValue="">
            <option value="" disabled>Select…</option>
            {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="ZIP code" error={errors.zip?.message}><input {...register("zip")} /></Field>
      </Section>

      <Section title="Inventory" desc="Which brands do you regularly sell? Pick all that apply.">
        <div className="md:col-span-2">
          <input
            placeholder="Search brands…"
            value={brandQuery}
            onChange={e => setBrandQuery(e.target.value)}
          />
          {errors.brands && <p className="text-[var(--color-accent)] text-xs mt-1">{errors.brands.message as string}</p>}
          <div className="flex flex-wrap gap-2 mt-3">
            {filteredBrands.map(b => {
              const on = selectedBrands.includes(b);
              return (
                <button
                  type="button" key={b} onClick={() => toggleBrand(b)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition ${
                    on
                      ? "bg-[var(--color-accent)] border-[var(--color-accent)] text-white"
                      : "bg-[var(--color-surface-2)] border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-accent)]"
                  }`}
                >{b}</button>
              );
            })}
          </div>
        </div>
      </Section>

      <Section title="Operations" desc="A few quick details about how you work.">
        <Field label="Do you ship vehicles out of state?" full>
          <div className="flex gap-3">
            <label className="flex items-center gap-2"><input type="radio" className="w-auto" {...register("ships_out_of_state", { setValueAs: (v: string) => v === "true" })} value="true" /> Yes</label>
            <label className="flex items-center gap-2"><input type="radio" className="w-auto" {...register("ships_out_of_state", { setValueAs: (v: string) => v === "true" })} value="false" defaultChecked /> No</label>
          </div>
        </Field>
        <Field label="How do you verify buyer identity?" error={errors.id_verification_method?.message} full>
          <select {...register("id_verification_method")} defaultValue="">
            <option value="" disabled>Select…</option>
            <option>In-person</option><option>Notary</option><option>Video call</option><option>Third-party service</option><option>Other</option>
          </select>
        </Field>
        <Field label="Want to receive Motosaic pricing deals?" full>
          <div className="flex gap-3">
            <label className="flex items-center gap-2"><input type="radio" className="w-auto" {...register("wants_pricing_deals", { setValueAs: (v: string) => v === "true" })} value="true" /> Yes, send me deals</label>
            <label className="flex items-center gap-2"><input type="radio" className="w-auto" {...register("wants_pricing_deals", { setValueAs: (v: string) => v === "true" })} value="false" defaultChecked /> No thanks</label>
          </div>
        </Field>
        <Field label="Anything else? (optional)" full><textarea rows={3} {...register("notes")} /></Field>
      </Section>

      {serverError && <p className="text-[var(--color-accent)] text-sm">{serverError}</p>}

      <button
        type="submit" disabled={submitting}
        className="bg-[var(--color-accent)] hover:opacity-90 disabled:opacity-50 text-white font-bold tracking-wide uppercase py-4 rounded-xl text-sm"
      >
        {submitting ? "Submitting…" : "Become a Partner"}
      </button>
    </form>
  );
}
