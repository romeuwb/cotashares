
-- Fix: allow seller to create transaction when accepting a proposal
DROP POLICY "System creates transactions" ON public.transactions;

CREATE POLICY "Participants create transactions"
ON public.transactions
FOR INSERT
WITH CHECK (
  auth.uid() = buyer_id OR auth.uid() = seller_id
);
