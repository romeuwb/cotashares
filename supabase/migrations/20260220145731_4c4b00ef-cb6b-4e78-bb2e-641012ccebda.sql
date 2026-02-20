
-- Add cota type and monthly access tracking columns
ALTER TABLE public.cotas ADD COLUMN cota_type text NOT NULL DEFAULT 'hospedagem';
ALTER TABLE public.cotas ADD COLUMN monthly_access_limit integer;
ALTER TABLE public.cotas ADD COLUMN monthly_uses integer NOT NULL DEFAULT 0;
ALTER TABLE public.cotas ADD COLUMN month_reset_date date DEFAULT CURRENT_DATE;

-- Add check constraint for valid cota_type
ALTER TABLE public.cotas ADD CONSTRAINT cotas_cota_type_check CHECK (cota_type IN ('hospedagem', 'ingresso'));
