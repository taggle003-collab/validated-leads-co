-- Withdrawal requests table
CREATE TABLE public.withdrawal_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  requester_id TEXT NOT NULL,
  requester_email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'creator',
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  amount NUMERIC NOT NULL CHECK (amount >= 50),
  currency TEXT NOT NULL DEFAULT 'USD',
  payout_method TEXT NOT NULL DEFAULT 'paypal',
  payout_destination TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  dodo_payout_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  paid_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_withdrawal_requester ON public.withdrawal_requests(requester_id);
CREATE INDEX idx_withdrawal_status ON public.withdrawal_requests(status);
CREATE INDEX idx_withdrawal_role ON public.withdrawal_requests(role);

ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read withdrawal requests"
  ON public.withdrawal_requests FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert withdrawal requests"
  ON public.withdrawal_requests FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update withdrawal requests"
  ON public.withdrawal_requests FOR UPDATE
  USING (true);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_withdrawal_requests_updated_at
  BEFORE UPDATE ON public.withdrawal_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();