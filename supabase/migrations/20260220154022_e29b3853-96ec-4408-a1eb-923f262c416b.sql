-- Attach trigger for admin notification on new listing
CREATE TRIGGER on_new_listing_notify_admin
  AFTER INSERT ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_admin_new_listing();

-- Attach trigger for seller notification on listing status change
CREATE TRIGGER on_listing_status_change_notify_seller
  AFTER UPDATE ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_seller_listing_status();

-- Attach trigger for seller notification on new proposal
CREATE TRIGGER on_new_proposal_notify_seller
  AFTER INSERT ON public.proposals
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_proposal();