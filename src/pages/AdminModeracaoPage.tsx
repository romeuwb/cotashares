import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Check, X, Eye } from "lucide-react";

const AdminModeracaoPage = () => {
  const [pendingListings, setPendingListings] = useState<any[]>([]);
  const [pendingDocs, setPendingDocs] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const [listingsRes, docsRes] = await Promise.all([
        supabase.from("listings").select("*, cotas(*, resorts(*))").eq("status", "pendente"),
        supabase.from("documents").select("*").eq("status", "pendente"),
      ]);
      
      // Fetch seller profiles separately
      const listings = listingsRes.data || [];
      if (listings.length > 0) {
        const sellerIds = [...new Set(listings.map((l: any) => l.seller_id))];
        const { data: profiles } = await supabase.from("profiles").select("user_id, full_name").in("user_id", sellerIds);
        const profileMap = Object.fromEntries((profiles || []).map((p: any) => [p.user_id, p.full_name]));
        listings.forEach((l: any) => { l.seller_name = profileMap[l.seller_id] || "Desconhecido"; });
      }
      
      setPendingListings(listings);
      setPendingDocs(docsRes.data || []);
    };
    fetchData();
  }, []);

  const updateListingStatus = async (id: string, status: string) => {
    await supabase.from("listings").update({ status: status as "aprovado" | "rejeitado" }).eq("id", id);
    setPendingListings((prev) => prev.filter((l) => l.id !== id));
  };

  const updateDocStatus = async (id: string, status: string) => {
    await supabase.from("documents").update({ status: status as "aprovado" | "rejeitado" }).eq("id", id);
    setPendingDocs((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Moderação</h1>
          <p className="text-muted-foreground">Aprove anúncios e documentos pendentes</p>
        </div>

        {/* Pending Listings */}
        <Card className="shadow-premium border-border/50">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-accent" />
              Anúncios Pendentes ({pendingListings.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingListings.length === 0 ? (
              <p className="text-center py-6 text-muted-foreground">Nenhum anúncio pendente</p>
            ) : (
              <div className="space-y-3">
                {pendingListings.map((l) => (
                  <div key={l.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">
                        {l.cotas?.resorts?.name} — {l.cotas?.cota_type === 'ingresso' ? l.cotas?.unit_number : `Unidade ${l.cotas?.unit_number}`}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {l.type === "aluguel" ? "Aluguel" : l.type === "ingresso" ? "Ingresso / Acesso" : "Venda"} · R$ {Number(l.price).toLocaleString("pt-BR")}
                        {l.type === "ingresso" && l.quantity ? ` · ${l.quantity} ingresso(s)` : ""}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">Vendedor: {l.seller_name || "Desconhecido"}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="gold" onClick={() => updateListingStatus(l.id, "aprovado")}>
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateListingStatus(l.id, "rejeitado")}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Documents */}
        <Card className="shadow-premium border-border/50">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Eye className="h-5 w-5 text-accent" />
              Documentos Pendentes ({pendingDocs.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingDocs.length === 0 ? (
              <p className="text-center py-6 text-muted-foreground">Nenhum documento pendente</p>
            ) : (
              <div className="space-y-3">
                {pendingDocs.map((d) => (
                  <div key={d.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">{d.file_name}</p>
                      <p className="text-sm text-muted-foreground">{d.doc_type}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="gold" onClick={() => updateDocStatus(d.id, "aprovado")}>
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateDocStatus(d.id, "rejeitado")}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminModeracaoPage;
