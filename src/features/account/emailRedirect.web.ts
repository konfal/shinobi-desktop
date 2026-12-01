/**
 * Desktop / web: there is no deep link back into the app, so email links
 * keep Supabase's Site URL. Opening such a link still confirms the address
 * on Supabase's side; the user then signs in with their password.
 */
export function emailRedirectUrl(): string | undefined {
  return undefined;
}
