
-- Create listing plans table
CREATE TABLE public.listing_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL, -- 'basico', 'destaque', 'premium'
  display_name TEXT NOT NULL,
  description TEXT,
  daily_rate NUMERIC NOT NULL DEFAULT 0, -- custo por dia de boost
  badge_color TEXT, -- cor do badge visual
  sort_priority INTEGER NOT NULL DEFAULT 0, -- maior = aparece primeiro
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.listing_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active plans"
ON public.listing_plans FOR SELECT
USING (true);

CREATE POLICY "Admins manage plans"
ON public.listing_plans FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Add boost fields to listings
ALTER TABLE public.listings
ADD COLUMN plan_id UUID REFERENCES public.listing_plans(id),
ADD COLUMN boost_days INTEGER DEFAULT 0,
ADD COLUMN boost_start TIMESTAMP WITH TIME ZONE,
ADD COLUMN boost_end TIMESTAMP WITH TIME ZONE,
ADD COLUMN boost_fee NUMERIC DEFAULT 0,
ADD COLUMN boost_payment_method TEXT DEFAULT 'repasse'; -- 'antecipado' ou 'repasse'

-- Seed default plans
INSERT INTO public.listing_plans (name, display_name, description, daily_rate, badge_color, sort_priority) VALUES
  ('basico', 'Básico', 'Anúncio padrão sem destaque. Gratuito.', 0, NULL, 0),
  ('destaque', 'Destaque', 'Badge dourado + posição elevada na listagem.', 5.00, 'gold', 10),
  ('premium', 'Premium', 'Banner exclusivo + topo da lista + destaque na busca.', 12.00, 'diamond', 20);
