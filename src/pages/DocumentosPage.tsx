import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, FileText, CheckCircle, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";

const statusIcons: Record<string, any> = {
  pendente: Clock,
  aprovado: CheckCircle,
  rejeitado: XCircle,
};

const statusColors: Record<string, string> = {
  pendente: "bg-gold/15 text-gold border-gold/30",
  aprovado: "bg-green-500/15 text-green-600 border-green-500/30",
  rejeitado: "bg-destructive/15 text-destructive border-destructive/30",
};

const DocumentosPage = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("documents")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setDocs(data || []));
  }, [user]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Documentos</h1>
            <p className="text-muted-foreground">Envie documentos para validação</p>
          </div>
        </div>

        {docs.length === 0 ? (
          <Card className="shadow-premium border-border/50">
            <CardContent className="py-12 text-center">
              <Upload className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">Nenhum documento enviado.</p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Envie escrituras e contratos para validação pelo administrador.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {docs.map((doc) => {
              const StatusIcon = statusIcons[doc.status];
              return (
                <Card key={doc.id} className="shadow-premium border-border/50">
                  <CardContent className="p-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-accent" />
                      <div>
                        <p className="font-medium text-foreground">{doc.file_name}</p>
                        <p className="text-xs text-muted-foreground">{doc.doc_type} · {new Date(doc.created_at).toLocaleDateString("pt-BR")}</p>
                      </div>
                    </div>
                    <Badge className={statusColors[doc.status]}>
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                    </Badge>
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

export default DocumentosPage;
