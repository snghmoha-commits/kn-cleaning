// KN Cleaning : e-mail au gérant pour chaque demande de rendez-vous du site.
// Appelée par la base avec le seul identifiant du rendez-vous. Un rendez-vous n'est notifié qu'une fois,
// donc un appel extérieur ne peut ni lire de données ni provoquer d'envois répétés.
import { createClient } from "jsr:@supabase/supabase-js@2.45.4";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const hm = (m: number) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response(null, { status: 405 });
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return Response.json({ etat: "non configure" }, { status: 503 });

  let id = "";
  try { id = String((await req.json()).id ?? ""); } catch { /* corps invalide */ }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response(null, { status: 400 });

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: a } = await db.from("kn_appts").update({ notified_at: new Date().toISOString() })
    .eq("id", id).eq("src", "Site").is("notified_at", null).select("svc,day,start_min,car,state").maybeSingle();
  if (!a) return Response.json({ etat: "rien a envoyer" });

  const { data: s } = await db.from("kn_settings").select("biz").eq("id", 1).single();
  const jour = new Intl.DateTimeFormat("fr-BE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(a.day + "T12:00:00Z"));
  const quand = `${jour} à ${hm(a.start_min)}`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: Deno.env.get("KN_MAIL_FROM") ?? "KN Cleaning <onboarding@resend.dev>",
      to: [s?.biz?.email],
      subject: `Demande à confirmer : ${quand}`,
      html: `<div style="font:16px/1.5 Arial,sans-serif;color:#0a0f1a"><p>Un client demande un rendez-vous sur votre site. Il attend votre réponse.</p><p style="font-size:20px;margin:0"><b>${esc(quand)}</b></p><p>${esc(a.svc)} · ${esc(a.car)}${a.state ? `<br>État de l'intérieur : ${esc(a.state)}` : ""}</p><p><a href="https://kncleaning.com/gerant/" style="display:inline-block;background:#2e9bff;color:#0a0f1a;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:bold">Choisir la durée et confirmer</a></p><p style="color:#566072;font-size:14px">Le nom, le téléphone et l'adresse du client sont dans votre espace gérant.</p></div>`,
    }),
  });
  if (!r.ok) {
    console.error("Resend", r.status, await r.text());
    await db.from("kn_appts").update({ notified_at: null }).eq("id", id);
    return Response.json({ etat: "echec" }, { status: 502 });
  }
  return Response.json({ etat: "envoye" });
});
