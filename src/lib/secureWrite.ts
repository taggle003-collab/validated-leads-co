import { supabase } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";

/**
 * Calls the secure-write edge function, attaching the current Firebase ID token.
 * The function verifies the token + ownership/admin role server-side.
 */
export async function secureWrite<T = any>(action: Record<string, unknown>): Promise<T> {
  const fbUser = auth.currentUser;
  if (!fbUser) throw new Error("You must be signed in.");
  const idToken = await fbUser.getIdToken();

  const { data, error } = await supabase.functions.invoke("secure-write", {
    body: action,
    headers: { "x-firebase-token": idToken },
  });
  if (error) {
    // supabase.functions.invoke wraps non-2xx as error; try to surface server message
    let responseMsg: string | undefined;
    const context = (error as any)?.context;
    if (context && typeof context.json === "function") {
      try {
        const body = await context.clone().json();
        responseMsg = body?.error || body?.message;
      } catch {}
    }
    const serverMsg =
      (data as any)?.error ||
      responseMsg ||
      (error as any)?.context?.error ||
      error.message;
    throw new Error(serverMsg || "Request failed");
  }
  if (data && (data as any).error) throw new Error((data as any).error);
  return data as T;
}