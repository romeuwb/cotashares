
-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  is_read BOOLEAN NOT NULL DEFAULT false,
  link TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can view their own notifications
CREATE POLICY "Users view own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

-- Users can update (mark read) their own notifications
CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- System/triggers can insert notifications (via security definer functions)
CREATE POLICY "System inserts notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Function to notify admins when a new listing is created
CREATE OR REPLACE FUNCTION public.notify_admin_new_listing()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  admin_record RECORD;
  resort_name TEXT;
  seller_name TEXT;
BEGIN
  -- Get resort name
  SELECT r.name INTO resort_name
  FROM cotas c JOIN resorts r ON c.resort_id = r.id
  WHERE c.id = NEW.cota_id;

  -- Get seller name
  SELECT p.full_name INTO seller_name
  FROM profiles p WHERE p.user_id = NEW.seller_id;

  -- Notify all admins
  FOR admin_record IN SELECT user_id FROM user_roles WHERE role = 'admin'
  LOOP
    INSERT INTO notifications (user_id, title, message, type, link)
    VALUES (
      admin_record.user_id,
      'Novo anúncio pendente',
      'O usuário ' || COALESCE(seller_name, 'Desconhecido') || ' criou um anúncio no resort ' || COALESCE(resort_name, 'N/A') || ' aguardando aprovação.',
      'listing_pending',
      '/admin/moderacao'
    );
  END LOOP;

  RETURN NEW;
END;
$$;

-- Function to notify seller when listing status changes
CREATE OR REPLACE FUNCTION public.notify_seller_listing_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  resort_name TEXT;
  status_label TEXT;
BEGIN
  -- Only trigger on status change
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;

  SELECT r.name INTO resort_name
  FROM cotas c JOIN resorts r ON c.resort_id = r.id
  WHERE c.id = NEW.cota_id;

  IF NEW.status = 'aprovado' THEN
    status_label := 'aprovado';
  ELSIF NEW.status = 'rejeitado' THEN
    status_label := 'rejeitado';
  ELSE
    RETURN NEW;
  END IF;

  INSERT INTO notifications (user_id, title, message, type, link)
  VALUES (
    NEW.seller_id,
    'Anúncio ' || status_label,
    'Seu anúncio no resort ' || COALESCE(resort_name, 'N/A') || ' foi ' || status_label || '.',
    'listing_' || status_label,
    '/dashboard'
  );

  RETURN NEW;
END;
$$;

-- Function to notify on new proposals
CREATE OR REPLACE FUNCTION public.notify_new_proposal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  resort_name TEXT;
  buyer_name TEXT;
BEGIN
  SELECT r.name INTO resort_name
  FROM listings l JOIN cotas c ON l.cota_id = c.id JOIN resorts r ON c.resort_id = r.id
  WHERE l.id = NEW.listing_id;

  SELECT p.full_name INTO buyer_name
  FROM profiles p WHERE p.user_id = NEW.buyer_id;

  -- Notify seller
  INSERT INTO notifications (user_id, title, message, type, link)
  VALUES (
    NEW.seller_id,
    'Nova proposta recebida',
    COALESCE(buyer_name, 'Um comprador') || ' enviou uma proposta de R$ ' || NEW.amount || ' para o resort ' || COALESCE(resort_name, 'N/A') || '.',
    'proposal_new',
    '/propostas'
  );

  RETURN NEW;
END;
$$;

-- Create triggers
CREATE TRIGGER on_listing_created
  AFTER INSERT ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_admin_new_listing();

CREATE TRIGGER on_listing_status_changed
  AFTER UPDATE ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_seller_listing_status();

CREATE TRIGGER on_proposal_created
  AFTER INSERT ON public.proposals
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_proposal();
