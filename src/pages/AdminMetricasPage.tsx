import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, Users, DollarSign } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["hsl(43, 65%, 55%)", "hsl(216, 50%, 16%)", "hsl(216, 40%, 25%)", "hsl(43, 70%, 75%)"];

const AdminMetricasPage = () => {
  const [stats, setStats] = useState({
    totalListings: 0,
    totalTransactions: 0,
    totalVGV: 0,
    totalFees: 0,
  });

  const [typeData, setTypeData] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const [listingsRes, txnsRes] = await Promise.all([
        supabase.from("listings").select("type"),
        supabase.from("transactions").select("amount, platform_fee, status"),
      ]);

      const listings = listingsRes.data || [];
      const txns = txnsRes.data || [];

      const totalVGV = txns.reduce((sum, t) => sum + Number(t.amount), 0);
      const totalFees = txns.reduce((sum, t) => sum + Number(t.platform_fee), 0);

      setStats({
        totalListings: listings.length,
        totalTransactions: txns.length,
        totalVGV,
        totalFees,
      });

      const aluguel = listings.filter((l) => l.type === "aluguel").length;
      const venda = listings.filter((l) => l.type === "venda").length;
      setTypeData([
        { name: "Aluguel", value: aluguel },
        { name: "Venda", value: venda },
      ]);
    };
    fetch();
  }, []);

  const monthlyData = [
    { month: "Jan", vgv: 0 },
    { month: "Fev", vgv: 0 },
    { month: "Mar", vgv: stats.totalVGV },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Métricas de Negócio</h1>
          <p className="text-muted-foreground">Acompanhe os indicadores da plataforma</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Anúncios Totais", value: stats.totalListings.toString(), icon: BarChart3 },
            { label: "Transações", value: stats.totalTransactions.toString(), icon: TrendingUp },
            { label: "VGV Total", value: `R$ ${stats.totalVGV.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, icon: DollarSign },
            { label: "Comissões", value: `R$ ${stats.totalFees.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, icon: DollarSign },
          ].map((s) => (
            <Card key={s.label} className="shadow-premium border-border/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{s.label}</p>
                    <p className="text-2xl font-bold text-foreground mt-1">{s.value}</p>
                  </div>
                  <div className="w-11 h-11 rounded-lg bg-accent/10 flex items-center justify-center">
                    <s.icon className="h-5 w-5 text-accent" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-premium border-border/50">
            <CardHeader>
              <CardTitle className="font-display">VGV Mensal</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 25%, 25%)" />
                   <XAxis dataKey="month" tick={{ fill: 'hsl(220, 12%, 58%)' }} />
                   <YAxis tick={{ fill: 'hsl(220, 12%, 58%)' }} />
                   <Tooltip contentStyle={{ backgroundColor: 'hsl(222, 40%, 14%)', border: '1px solid hsl(222, 25%, 20%)', borderRadius: '8px', color: 'hsl(220, 20%, 93%)' }} />
                  <Bar dataKey="vgv" fill="hsl(43, 65%, 55%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-premium border-border/50">
            <CardHeader>
              <CardTitle className="font-display">Tipo de Anúncio</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              {typeData.length > 0 && typeData.some(d => d.value > 0) ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={typeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {typeData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(222, 40%, 14%)', border: '1px solid hsl(222, 25%, 20%)', borderRadius: '8px', color: 'hsl(220, 20%, 93%)' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted-foreground py-8">Sem dados suficientes</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminMetricasPage;
