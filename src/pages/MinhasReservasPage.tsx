import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Ticket, Calendar, MapPin, Clock } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const statusLabels: Record<string, string> = {
  pendente: "Pendente",
  pago_retido: "Pago (em custódia)",
  em_uso: "Em uso",
  finalizado: "Finalizado",
  cancelado: "Cancelado",
};

const statusColors: Record<string, string> = {
  pendente: "bg-yellow-500/15 text-yellow-600 border-yellow-500/30",
  pago_retido: "bg-blue-500/15 text-blue-600 border-blue-500/30",
  em_uso: "bg-green-500/15 text-green-600 border-green-500/30",
  finalizado: "bg-muted text-muted-foreground border-border",
  cancelado: "bg-destructive/15 text-destructive border-destructive/30",
};

const MinhasReservasPage = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchReservations = async () => {
      // Fetch transactions where user is the buyer and listing type is 'aluguel'
      const { data } = await supabase
        .from("transactions")
        .select("*, listings(*, cotas(*, resorts(*)))")
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false });

      // Filter only rental transactions
      const rentals = (data || []).filter(
        (t: any) => t.listings?.type === "aluguel" || t.listings?.type === "ingresso"
      );
      setReservations(rentals);
      setLoading(false);
    };
    fetchReservations();
  }, [user]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Minhas Reservas</h1>
          <p className="text-muted-foreground">Acompanhe suas semanas alugadas e ingressos adquiridos</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : reservations.length === 0 ? (
          <Card className="shadow-premium border-border/50">
            <CardContent className="py-12 text-center">
              <Ticket className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground font-medium">Nenhuma reserva encontrada.</p>
              <p className="text-muted-foreground/70 text-sm mt-1">
                Explore o marketplace para encontrar semanas disponíveis!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {reservations.map((r) => {
              const resort = r.listings?.cotas?.resorts;
              const listing = r.listings;
              return (
                <Card key={r.id} className="shadow-premium border-border/50">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display font-semibold text-foreground">
                            {resort?.name || "Resort"}
                          </h3>
                          <Badge className={statusColors[r.status] || ""}>
                            {statusLabels[r.status] || r.status}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {resort?.location}, {resort?.state}
                          </span>
                          {listing?.week_start && listing?.week_end && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {format(new Date(listing.week_start), "dd MMM", { locale: ptBR })} — {format(new Date(listing.week_end), "dd MMM yyyy", { locale: ptBR })}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-foreground mt-1">
                          R$ {Number(r.amount).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {format(new Date(r.created_at), "dd/MM/yyyy HH:mm")}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MinhasReservasPage;
