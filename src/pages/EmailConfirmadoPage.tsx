import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

const EmailConfirmadoPage = () => {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Sign out so the user must login manually after confirming email
    const handleConfirmation = async () => {
      await supabase.auth.signOut();
      setReady(true);
    };
    handleConfirmation();
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-navy">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-navy flex items-center justify-center p-4">
      <Card className="max-w-md w-full shadow-premium border-border/50">
        <CardContent className="pt-8 pb-8 text-center space-y-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/20 mx-auto">
            <CheckCircle className="h-8 w-8 text-accent" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-display font-bold text-foreground">
              E-mail confirmado!
            </h1>
            <p className="text-muted-foreground">
              Sua conta foi ativada com sucesso. Agora faça login para acessar a plataforma.
            </p>
          </div>
          <Button variant="gold" className="w-full" onClick={() => navigate("/auth")}>
            Ir para o Login
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailConfirmadoPage;
