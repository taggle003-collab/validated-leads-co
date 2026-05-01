// Withdrawals data layer + balance computation
import { supabase } from "@/integrations/supabase/client";
import { getUserPayments } from "@/lib/firestore";

export const MIN_WITHDRAWAL = 50;
export const CREATOR_SHARE = 0.9;
export const PLATFORM_SHARE = 0.1;

export type WithdrawalStatus =
  | "pending"
  | "approved"
  | "paid"
  | "rejected"
  | "failed";

export interface WithdrawalRequest {
  id: string;
  requesterId: string;
  requesterEmail: string;
  role: "creator" | "admin";
  projectId: string | null;
  amount: number;
  currency: string;
  payoutMethod: string;
  payoutDestination: string;
  status: WithdrawalStatus;
  adminNotes: string | null;
  dodoPayoutId: string | null;
  createdAt: string;
  reviewedAt: string | null;
  paidAt: string | null;
}

const rowToWithdrawal = (row: any): WithdrawalRequest => ({
  id: row.id,
  requesterId: row.requester_id,
  requesterEmail: row.requester_email,
  role: row.role,
  projectId: row.project_id,
  amount: Number(row.amount),
  currency: row.currency,
  payoutMethod: row.payout_method,
  payoutDestination: row.payout_destination,
  status: row.status,
  adminNotes: row.admin_notes,
  dodoPayoutId: row.dodo_payout_id,
  createdAt: row.created_at,
  reviewedAt: row.reviewed_at,
  paidAt: row.paid_at,
});

/** Computes a creator's available balance from completed payments minus locked withdrawals. */
export const getCreatorBalance = async (userId: string) => {
  const payments = await getUserPayments(userId);
  const grossEarned = payments
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0);
  const earned = grossEarned * CREATOR_SHARE;

  const { data: withdrawals, error } = await supabase
    .from("withdrawal_requests")
    .select("amount, status")
    .eq("requester_id", userId)
    .eq("role", "creator");
  if (error) throw error;

  const locked = (withdrawals || [])
    .filter((w: any) => w.status === "pending" || w.status === "approved" || w.status === "paid")
    .reduce((sum: number, w: any) => sum + Number(w.amount), 0);

  return {
    grossEarned,
    netEarned: earned,
    locked,
    available: Math.max(0, earned - locked),
  };
};

/** Computes the platform admin balance: 10% of all completed payments minus admin withdrawals. */
export const getAdminBalance = async () => {
  const { data: payments, error } = await supabase
    .from("payments")
    .select("amount, status")
    .eq("status", "completed");
  if (error) throw error;

  const grossPlatform = (payments || []).reduce(
    (sum: number, p: any) => sum + Number(p.amount),
    0,
  );
  const platformShare = grossPlatform * PLATFORM_SHARE;

  const { data: withdrawals, error: wErr } = await supabase
    .from("withdrawal_requests")
    .select("amount, status")
    .eq("role", "admin");
  if (wErr) throw wErr;

  const locked = (withdrawals || [])
    .filter((w: any) => w.status === "pending" || w.status === "approved" || w.status === "paid")
    .reduce((sum: number, w: any) => sum + Number(w.amount), 0);

  return {
    grossPlatform,
    platformShare,
    locked,
    available: Math.max(0, platformShare - locked),
  };
};

export const requestWithdrawal = async (input: {
  requesterId: string;
  requesterEmail: string;
  role: "creator" | "admin";
  amount: number;
  payoutMethod: string;
  payoutDestination: string;
  projectId?: string | null;
}) => {
  if (input.amount < MIN_WITHDRAWAL) {
    throw new Error(`Minimum withdrawal is $${MIN_WITHDRAWAL}`);
  }
  const { data, error } = await supabase
    .from("withdrawal_requests")
    .insert({
      requester_id: input.requesterId,
      requester_email: input.requesterEmail,
      role: input.role,
      amount: input.amount,
      payout_method: input.payoutMethod,
      payout_destination: input.payoutDestination,
      project_id: input.projectId || null,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
};

export const getMyWithdrawals = async (userId: string) => {
  const { data, error } = await supabase
    .from("withdrawal_requests")
    .select("*")
    .eq("requester_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToWithdrawal);
};

export const getAllWithdrawals = async (status?: WithdrawalStatus) => {
  let query = supabase
    .from("withdrawal_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(rowToWithdrawal);
};

export const cancelWithdrawal = async (id: string) => {
  const { error } = await supabase
    .from("withdrawal_requests")
    .update({ status: "rejected", admin_notes: "Cancelled by user" })
    .eq("id", id)
    .eq("status", "pending");
  if (error) throw error;
};

/** Calls the secure edge function to approve or reject a withdrawal. */
export const processWithdrawal = async (
  withdrawalId: string,
  action: "approve" | "reject",
  adminNotes?: string,
) => {
  // Pass Firebase ID token so the edge function can verify admin status server-side.
  const { auth } = await import("@/lib/firebase");
  const fbUser = auth.currentUser;
  if (!fbUser) throw new Error("You must be signed in.");
  const idToken = await fbUser.getIdToken();

  const { data, error } = await supabase.functions.invoke("process-withdrawal", {
    body: { withdrawalId, action, adminNotes },
    headers: { "x-firebase-token": idToken },
  });
  if (error) throw error;
  return data;
};
