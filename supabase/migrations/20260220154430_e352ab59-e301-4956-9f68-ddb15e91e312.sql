
-- Recreate triggers for notifications
CREATE OR REPLACE TRIGGER on_new_listing_notify_admin
  AFTER INSERT ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_admin_new_listing();

CREATE OR REPLACE TRIGGER on_listing_status_change_notify_seller
  AFTER UPDATE ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_seller_listing_status();

CREATE OR REPLACE TRIGGER on_new_proposal_notify_seller
  AFTER INSERT ON public.proposals
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_proposal();
