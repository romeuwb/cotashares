import { Check, Clock, CreditCard, Home, ShieldCheck, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TrackerStep {
  label: string;
  description: string;
  icon: React.ElementType;
  status: "completed" | "current" | "upcoming" | "cancelled";
  date?: string;
}

interface TransactionTrackerProps {
  steps: TrackerStep[];
}

const statusStyles = {
  completed: "bg-accent text-accent-foreground",
  current: "bg-primary text-primary-foreground ring-2 ring-accent ring-offset-2 ring-offset-background animate-pulse",
  upcoming: "bg-muted text-muted-foreground",
  cancelled: "bg-destructive/15 text-destructive",
};

const TransactionTracker = ({ steps }: TransactionTrackerProps) => {
  return (
    <div className="space-y-0">
      {steps.map((step, i) => (
        <div key={i} className="flex gap-4">
          {/* Line + Icon */}
          <div className="flex flex-col items-center">
            <div className={cn("w-9 h-9 rounded-full flex items-center justify-center shrink-0", statusStyles[step.status])}>
              {step.status === "completed" ? <Check className="h-4 w-4" /> : step.status === "cancelled" ? <XCircle className="h-4 w-4" /> : <step.icon className="h-4 w-4" />}
            </div>
            {i < steps.length - 1 && (
              <div className={cn("w-0.5 flex-1 min-h-[2rem]", step.status === "completed" ? "bg-accent" : "bg-border")} />
            )}
          </div>
          {/* Content */}
          <div className="pb-6 pt-1">
            <p className={cn("text-sm font-semibold", step.status === "cancelled" ? "text-destructive" : "text-foreground")}>{step.label}</p>
            <p className="text-xs text-muted-foreground">{step.description}</p>
            {step.date && <p className="text-xs text-muted-foreground/70 mt-0.5">{step.date}</p>}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TransactionTracker;

export const getAluguelSteps = (status: string): TrackerStep[] => {
  const all: (TrackerStep & { afterStatus: string[] })[] = [
    { label: "Proposta Enviada", description: "Aguardando resposta do proprietário", icon: Clock, status: "upcoming", afterStatus: ["pendente", "pago_retido", "em_uso", "finalizado"] },
    { label: "Proposta Aceita", description: "Proposta aprovada pelo vendedor", icon: Check, status: "upcoming", afterStatus: ["pago_retido", "em_uso", "finalizado"] },
    { label: "Pagamento Realizado", description: "Valor retido em escrow pela plataforma", icon: CreditCard, status: "upcoming", afterStatus: ["pago_retido", "em_uso", "finalizado"] },
    { label: "Check-in Confirmado", description: "Período de uso iniciado", icon: Home, status: "upcoming", afterStatus: ["em_uso", "finalizado"] },
    { label: "Concluído", description: "Pagamento liberado ao proprietário", icon: ShieldCheck, status: "upcoming", afterStatus: ["finalizado"] },
  ];

  return all.map((s, i) => {
    const completed = s.afterStatus.includes(status);
    const isCurrent = !completed && (i === 0 || all[i - 1].afterStatus.includes(status));
    return {
      ...s,
      status: status === "cancelado" && !completed ? "cancelled" : completed ? "completed" : isCurrent ? "current" : "upcoming",
    };
  });
};
