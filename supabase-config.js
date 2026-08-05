/* ============================================================================
   KN CLEANING — ADMIN · Configuration Supabase
   ----------------------------------------------------------------------------
   👉 Vos identifiants de projet Supabase.
      - url : Project URL
      - key : clé PUBLIABLE (sb_publishable_… ou anon) — sans danger côté navigateur
              car la sécurité RLS est activée sur vos tables.
      Ne mettez JAMAIS ici la clé "secret" (sb_secret_…).
      Passez enabled à false pour revenir au mode local (démo hors-ligne).
   ============================================================================ */
window.KN_SUPABASE = {
  enabled: true,
  url: "https://uivfnmefkfuevklnjmos.supabase.co",
  key: "sb_publishable_YJsBAoV-1AWDSlSPMxc2hA_YSKwKt3w",
};
