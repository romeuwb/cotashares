import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AuthPage from "./pages/AuthPage";
import MarketplacePage from "./pages/MarketplacePage";
import DashboardPage from "./pages/DashboardPage";
import CotasPage from "./pages/CotasPage";
import PropostasPage from "./pages/PropostasPage";
import MinhasReservasPage from "./pages/MinhasReservasPage";
import TransacoesPage from "./pages/TransacoesPage";
import CarteiraPage from "./pages/CarteiraPage";
import ContratosPage from "./pages/ContratosPage";
import DocumentosPage from "./pages/DocumentosPage";
import AdminModeracaoPage from "./pages/AdminModeracaoPage";
import AdminFinanceiroPage from "./pages/AdminFinanceiroPage";
import AdminMetricasPage from "./pages/AdminMetricasPage";
import AdminConfigPage from "./pages/AdminConfigPage";
import AdminClientesPage from "./pages/AdminClientesPage";
import CheckoutPage from "./pages/CheckoutPage";
import NovoAnuncioPage from "./pages/NovoAnuncioPage";
import CompletarPerfilPage from "./pages/CompletarPerfilPage";
import AnuncioDetalhePage from "./pages/AnuncioDetalhePage";
import MeuPerfilPage from "./pages/MeuPerfilPage";
import EmailConfirmadoPage from "./pages/EmailConfirmadoPage";
import { MotionConfig } from "framer-motion";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <MotionConfig reducedMotion="user">
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/anuncio/:id" element={<AnuncioDetalhePage />} />
            <Route path="/email-confirmado" element={<EmailConfirmadoPage />} />
            <Route path="/completar-perfil" element={<ProtectedRoute skipProfileCheck><CompletarPerfilPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/dashboard/cotas" element={<ProtectedRoute><CotasPage /></ProtectedRoute>} />
            <Route path="/dashboard/propostas" element={<ProtectedRoute><PropostasPage /></ProtectedRoute>} />
            <Route path="/dashboard/reservas" element={<ProtectedRoute><MinhasReservasPage /></ProtectedRoute>} />
            <Route path="/dashboard/transacoes" element={<ProtectedRoute><TransacoesPage /></ProtectedRoute>} />
            <Route path="/dashboard/carteira" element={<ProtectedRoute><CarteiraPage /></ProtectedRoute>} />
            <Route path="/dashboard/contratos" element={<ProtectedRoute><ContratosPage /></ProtectedRoute>} />
            <Route path="/dashboard/documentos" element={<ProtectedRoute><DocumentosPage /></ProtectedRoute>} />
            <Route path="/dashboard/perfil" element={<ProtectedRoute><MeuPerfilPage /></ProtectedRoute>} />
            <Route path="/admin/moderacao" element={<ProtectedRoute requiredRole="admin"><AdminModeracaoPage /></ProtectedRoute>} />
            <Route path="/admin/clientes" element={<ProtectedRoute requiredRole="admin"><AdminClientesPage /></ProtectedRoute>} />
            <Route path="/admin/financeiro" element={<ProtectedRoute requiredRole="admin"><AdminFinanceiroPage /></ProtectedRoute>} />
            <Route path="/admin/metricas" element={<ProtectedRoute requiredRole="admin"><AdminMetricasPage /></ProtectedRoute>} />
            <Route path="/admin/configuracoes" element={<ProtectedRoute requiredRole="admin"><AdminConfigPage /></ProtectedRoute>} />
            <Route path="/admin/gateway" element={<ProtectedRoute requiredRole="admin"><AdminConfigPage /></ProtectedRoute>} />
            <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
            <Route path="/dashboard/novo-anuncio" element={<ProtectedRoute><NovoAnuncioPage /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
    </MotionConfig>
  </QueryClientProvider>
);

export default App;
