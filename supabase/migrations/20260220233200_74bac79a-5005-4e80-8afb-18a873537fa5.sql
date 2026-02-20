
-- Add quantity and rental_period columns to cotas
ALTER TABLE public.cotas
ADD COLUMN available_quantity integer NOT NULL DEFAULT 1,
ADD COLUMN rental_period text NOT NULL DEFAULT 'semana';

-- Add comment for clarity
COMMENT ON COLUMN public.cotas.available_quantity IS 'Quantidade de cotas disponíveis para comercialização';
COMMENT ON COLUMN public.cotas.rental_period IS 'Período de locação: diaria, semana, quinzena, mes';
