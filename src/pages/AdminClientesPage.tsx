import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, Search, Eye, ShieldCheck, Ban, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

type ClientProfile = {
  id: string;
  user_id: string;
  full_name: string;
  cpf: string | null;
  phone: string | null;
  address_city: string | null;
  address_state: string | null;
  created_at: string;
  roles: string[];
};

const AdminClientesPage = () => {
  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [selectedClient, setSelectedClient] = useState<ClientProfile | null>(null);

  const fetchClients = async () => {
    setLoading(true);
    const { data: profiles } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    const { data: roles } = await supabase.from("user_roles").select("*");

    if (profiles) {
      const mapped: ClientProfile[] = profiles.map((p: any) => ({
        id: p.id,
        user_id: p.user_id,
        full_name: p.full_name || "Sem nome",
        cpf: p.cpf,
        phone: p.phone,
        address_city: p.address_city,
        address_state: p.address_state,
        created_at: p.created_at,
        roles: roles?.filter((r: any) => r.user_id === p.user_id).map((r: any) => r.role) || [],
      }));
      setClients(mapped);
    }
    setLoading(false);
  };

  useEffect(() => { fetchClients(); }, []);

  const handleAddRole = async (userId: string, role: string) => {
    const { error } = await supabase.from("user_roles").insert({ user_id: userId, role: role as any });
    if (error) {
      if (error.code === "23505") toast.info("Usuário já possui essa role.");
      else toast.error("Erro: " + error.message);
    } else {
      toast.success(`Role "${role}" adicionada!`);
      fetchClients();
    }
  };

  const handleRemoveRole = async (userId: string, role: string) => {
    const { error } = await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role as any);
    if (error) toast.error("Erro: " + error.message);
    else { toast.success(`Role "${role}" removida!`); fetchClients(); }
  };

  const filtered = clients.filter((c) => {
    const matchesSearch = !search || c.full_name.toLowerCase().includes(search.toLowerCase()) || c.cpf?.includes(search) || c.phone?.includes(search);
    const matchesRole = filterRole === "all" || c.roles.includes(filterRole);
    return matchesSearch && matchesRole;
  });

  const roleColor = (role: string) => {
    if (role === "admin") return "bg-red-500/15 text-red-600 border-red-500/30";
    if (role === "owner") return "bg-accent/15 text-accent border-accent/30";
    return "bg-muted text-muted-foreground border-border";
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Gestão de Clientes</h1>
          <p className="text-muted-foreground">Visualize e gerencie os usuários cadastrados na plataforma</p>
        </div>

        <Card className="shadow-premium border-border/50">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Users className="h-5 w-5 text-accent" />
              Usuários Cadastrados
              <Badge variant="secondary" className="ml-2">{filtered.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar por nome, CPF ou telefone..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
              </div>
              <Select value={filterRole} onValueChange={setFilterRole}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Filtrar role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="buyer">Compradores</SelectItem>
                  <SelectItem value="owner">Proprietários</SelectItem>
                  <SelectItem value="admin">Admins</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            {loading ? (
              <p className="text-sm text-muted-foreground py-8 text-center">Carregando...</p>
            ) : (
              <div className="rounded-lg border border-border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead className="hidden sm:table-cell">CPF</TableHead>
                      <TableHead className="hidden md:table-cell">Cidade/UF</TableHead>
                      <TableHead>Roles</TableHead>
                      <TableHead className="hidden sm:table-cell">Cadastro</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">Nenhum usuário encontrado</TableCell></TableRow>
                    ) : filtered.map((client) => (
                      <TableRow key={client.id}>
                        <TableCell className="font-medium">{client.full_name}</TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground text-xs">{client.cpf || "—"}</TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground text-xs">
                          {client.address_city && client.address_state ? `${client.address_city}/${client.address_state}` : "—"}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {client.roles.map((r) => (
                              <Badge key={r} variant="outline" className={`text-[10px] ${roleColor(r)}`}>{r}</Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground text-xs">
                          {new Date(client.created_at).toLocaleDateString("pt-BR")}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedClient(client)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Client Detail Dialog */}
      <Dialog open={!!selectedClient} onOpenChange={(open) => !open && setSelectedClient(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Detalhes do Usuário</DialogTitle>
          </DialogHeader>
          {selectedClient && (
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <p className="text-sm"><span className="font-medium text-foreground">Nome:</span> {selectedClient.full_name}</p>
                <p className="text-sm"><span className="font-medium text-foreground">CPF:</span> {selectedClient.cpf || "Não informado"}</p>
                <p className="text-sm"><span className="font-medium text-foreground">Telefone:</span> {selectedClient.phone || "Não informado"}</p>
                <p className="text-sm"><span className="font-medium text-foreground">Cidade/UF:</span> {selectedClient.address_city && selectedClient.address_state ? `${selectedClient.address_city}/${selectedClient.address_state}` : "Não informado"}</p>
                <p className="text-sm"><span className="font-medium text-foreground">Cadastro:</span> {new Date(selectedClient.created_at).toLocaleDateString("pt-BR")}</p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">Roles</p>
                <div className="flex gap-2 flex-wrap">
                  {selectedClient.roles.map((r) => (
                    <Badge key={r} variant="outline" className={`${roleColor(r)} flex items-center gap-1`}>
                      {r}
                      {r !== "buyer" && (
                        <button onClick={() => { handleRemoveRole(selectedClient.user_id, r); setSelectedClient({ ...selectedClient, roles: selectedClient.roles.filter(x => x !== r) }); }} className="ml-1 hover:text-destructive">×</button>
                      )}
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2 mt-2">
                  {["owner", "admin"].filter((r) => !selectedClient.roles.includes(r)).map((r) => (
                    <Button key={r} variant="outline" size="sm" className="text-xs" onClick={() => { handleAddRole(selectedClient.user_id, r); setSelectedClient({ ...selectedClient, roles: [...selectedClient.roles, r] }); }}>
                      <ShieldCheck className="h-3 w-3 mr-1" /> Adicionar {r}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default AdminClientesPage;
