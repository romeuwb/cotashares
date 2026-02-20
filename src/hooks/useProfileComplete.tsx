import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export const useProfileComplete = () => {
  const { user, loading: authLoading } = useAuth();
  const [isComplete, setIsComplete] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setIsComplete(null);
      setLoading(false);
      return;
    }

    const check = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("cpf, phone, address_zip, address_city")
        .eq("user_id", user.id)
        .single();

      setIsComplete(!!(data?.cpf && data?.phone && data?.address_zip && data?.address_city));
      setLoading(false);
    };

    check();
  }, [user, authLoading]);

  return { isComplete, loading };
};
