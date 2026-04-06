"use client";
import { useMemo, useState } from "react";
import { BRANDS } from "@/lib/brands";
import { US_STATES } from "@/lib/states";

type Partner = {
  id: string; created_at: string;
  first_name: string; last_name: string; role: string;
  dealership_name: string; email: string; phone: string;
  address_line1?: string; city: string; state: string; zip: string;
  brands: string[];
  ships_out_of_state: boolean;
  id_verification_method?: string;
  wants_pricing_deals: boolean;
  notes?: string;
};

export default function PartnersTable({ partners }: { partners: Partner[] }) {
  const [q, setQ] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [shipsOnly, setShipsOnly] = useState(false);
  const [dealsOnly, setDealsOnly] = useState(false);
  const [zipNear, setZipNear] = useState("");
  const [sortKey, setSortKey] = useState<keyof Partner>("created_at");
  const [sortDir, setSortDir] = useState<"asc"|"desc">("desc");
  const [selected, setSelected] = useState<Partner | null>(null);

  const filtered = useMemo(() => {
    const ql = q.toLowerCase().trim();
    let rows = partners.filter(p => {
      if (stateFilter && p.state !== stateFilter) return false;
      if (brandFilter && !p.brands.includes(brandFilter)) return false;
      if (shipsOnly && !p.ships_out_of_state) return false;
      if (dealsOnly && !p.wants_pricing_deals) return false;
      if (ql) {
        const hay = [
          p.first_name, p.last_name, p.dealership_name, p.email, p.phone,
          p.city, p.state, p.zip, p.brands.join(" "), p.notes || "",
        ].join(" ").toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });
    if (zipNear.trim()) {
      const target = zipNear.trim();
      rows = rows.slice().sort((a, b) => {
        const da = Math.abs(parseInt(a.zip) - parseInt(target));
        const db = Math.abs(parseInt(b.zip) - parseInt(target));
        return da - db;
      });
    } else {
      rows = rows.slice().sort((a, b) => {
        const av = (a as any)[sortKey]; const bv = (b as any)[sortKey];
        if (av < bv) return sortDir === "asc" ? -1 : 1;
        if (av > bv) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }
    return rows;
  }, [partners, q, stateFilter, brandFilter, shipsOnly, dealsOnly, zipNear, sortKey, sortDir]);

  function header(label: string, key: keyof Partner) {
    const active = sortKey === key;
    return (
      <th
        className="text-left px-3 py-2 text-xs uppercase tracking-wider text-[var(--color-muted)] cursor-pointer select-none"
        onClick={() => {
          if (active) setSortDir(d => d === "asc" ? "desc" : "asc");
          else { setSortKey(key); setSortDir("asc"); }
        }}
      >
        {label}{active ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
      </th>
    );
  }

  function exportCsv() {
    const cols = ["created_at","first_name","last_name","role","dealership_name","email","phone","address_line1","city","state","zip","brands","ships_out_of_state","id_verification_method","wants_pricing_deals","notes"];
    const lines = [cols.join(",")];
    for (const p of filtered) {
      lines.push(cols.map(c => {
        let v: any = (p as any)[c];
        if (Array.isArray(v)) v = v.join("; ");
        if (v === null || v === undefined) v = "";
        const s = String(v).replace(/"/g, '""');
        return /[",\n]/.test(s) ? `"${s}"` : s;
      }).join(","));
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `motosaic-partners-${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-6 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-4">
        <input className="md:col-span-2" placeholder="Search name, dealer, email, city…" value={q} onChange={e=>setQ(e.target.value)} />
        <select value={stateFilter} onChange={e=>setStateFilter(e.target.value)}>
          <option value="">All states</option>
          {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={brandFilter} onChange={e=>setBrandFilter(e.target.value)}>
          <option value="">All brands</option>
          {BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
        <input placeholder="Find near ZIP…" value={zipNear} onChange={e=>setZipNear(e.target.value)} />
        <div className="flex flex-col gap-1 text-xs">
          <label className="flex items-center gap-2"><input type="checkbox" className="w-auto" checked={shipsOnly} onChange={e=>setShipsOnly(e.target.checked)} /> Ships out of state</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="w-auto" checked={dealsOnly} onChange={e=>setDealsOnly(e.target.checked)} /> Wants pricing deals</label>
        </div>
        <div className="md:col-span-6 flex justify-between items-center">
          <span className="text-xs text-[var(--color-muted)]">{filtered.length} of {partners.length} partners</span>
          <div className="flex gap-2">
            <button onClick={()=>{setQ("");setStateFilter("");setBrandFilter("");setShipsOnly(false);setDealsOnly(false);setZipNear("");}} className="px-3 py-1.5 text-xs border border-[var(--color-border)] rounded-lg">Reset</button>
            <button onClick={exportCsv} className="px-3 py-1.5 text-xs bg-[var(--color-accent)] text-white rounded-lg font-bold uppercase tracking-wide">Export CSV</button>
          </div>
        </div>
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-[var(--color-border)]">
            <tr>
              {header("Name","last_name")}
              {header("Dealership","dealership_name")}
              {header("City","city")}
              {header("State","state")}
              {header("ZIP","zip")}
              <th className="text-left px-3 py-2 text-xs uppercase tracking-wider text-[var(--color-muted)]">Brands</th>
              <th className="text-left px-3 py-2 text-xs uppercase tracking-wider text-[var(--color-muted)]">Ships</th>
              <th className="text-left px-3 py-2 text-xs uppercase tracking-wider text-[var(--color-muted)]">Deals</th>
              {header("Added","created_at")}
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface-2)] cursor-pointer" onClick={()=>setSelected(p)}>
                <td className="px-3 py-2">{p.first_name} {p.last_name}</td>
                <td className="px-3 py-2">{p.dealership_name}</td>
                <td className="px-3 py-2">{p.city}</td>
                <td className="px-3 py-2">{p.state}</td>
                <td className="px-3 py-2">{p.zip}</td>
                <td className="px-3 py-2"><div className="flex flex-wrap gap-1">{p.brands.slice(0,4).map(b => <span key={b} className="text-[10px] px-1.5 py-0.5 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded">{b}</span>)}{p.brands.length>4 && <span className="text-[10px] text-[var(--color-muted)]">+{p.brands.length-4}</span>}</div></td>
                <td className="px-3 py-2">{p.ships_out_of_state ? "✓" : "—"}</td>
                <td className="px-3 py-2">{p.wants_pricing_deals ? "✓" : "—"}</td>
                <td className="px-3 py-2 text-[var(--color-muted)] text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={9} className="px-3 py-12 text-center text-[var(--color-muted)]">No partners match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/70 flex items-end md:items-center justify-center z-50 p-4" onClick={()=>setSelected(null)}>
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 max-w-lg w-full" onClick={e=>e.stopPropagation()}>
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold">{selected.first_name} {selected.last_name}</h2>
                <p className="text-[var(--color-muted)]">{selected.role} · {selected.dealership_name}</p>
              </div>
              <button onClick={()=>setSelected(null)} className="text-[var(--color-muted)]">✕</button>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <p><a className="text-[var(--color-accent)]" href={`mailto:${selected.email}`}>{selected.email}</a></p>
              <p><a className="text-[var(--color-accent)]" href={`tel:${selected.phone}`}>{selected.phone}</a></p>
              <p>{selected.address_line1}{selected.address_line1 && <br/>}{selected.city}, {selected.state} {selected.zip}</p>
              <p className="pt-2"><span className="text-[var(--color-muted)]">Brands:</span> {selected.brands.join(", ")}</p>
              <p><span className="text-[var(--color-muted)]">Ships out of state:</span> {selected.ships_out_of_state ? "Yes" : "No"}</p>
              <p><span className="text-[var(--color-muted)]">ID verification:</span> {selected.id_verification_method || "—"}</p>
              <p><span className="text-[var(--color-muted)]">Wants deals:</span> {selected.wants_pricing_deals ? "Yes" : "No"}</p>
              {selected.notes && <p className="pt-2 italic">&ldquo;{selected.notes}&rdquo;</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
