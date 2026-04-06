import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { partnerSchema } from "@/lib/schema";

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = partnerSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  if (parsed.data.website) {
    // honeypot tripped — pretend success
    return NextResponse.json({ ok: true });
  }
  const { website: _hp, ...row } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from("partners").insert(row);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
