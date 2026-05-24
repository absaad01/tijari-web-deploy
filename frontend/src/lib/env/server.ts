import "server-only";

export function getServerEnv() {
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseSecretKey) {
    throw new Error("Missing SUPABASE_SECRET_KEY");
  }

  return {
    supabaseSecretKey,
  };
}
