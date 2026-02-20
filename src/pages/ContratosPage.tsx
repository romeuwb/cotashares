import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { FileText } from "lucide-react";

const ContratosPage = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Meus Contratos</h1>
          <p className="text-muted-foreground">Contratos gerados e vouchers de check-in</p>
        </div>

        <Card className="shadow-premium border-border/50">
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhum contrato gerado ainda.</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Contratos são gerados automaticamente após a confirmação de pagamento.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ContratosPage;
