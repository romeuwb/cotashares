
-- Add billing_type column to listing_plans (daily rate vs percentage vs fixed)
ALTER TABLE public.listing_plans
ADD COLUMN IF NOT EXISTS billing_type TEXT NOT NULL DEFAULT 'daily'
CHECK (billing_type IN ('daily', 'percentage', 'fixed'));

-- Add comment
COMMENT ON COLUMN public.listing_plans.billing_type IS 'How the plan is charged: daily (per day), percentage (% of sale), fixed (one-time fee)';
