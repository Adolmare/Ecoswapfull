import { AppLayout } from "@/components/templates/AppLayout";
import { AppHeader } from "@/components/organisms/AppHeader";
import { ArrowRight, CheckCircle2, Clock, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";

const trades = [
  {
    id: "1",
    userA: "Tú",
    itemA: "Cámara Canon AE-1",
    userB: "María L.",
    itemB: "Guitarra acústica Yamaha",
    status: "aceptado" as const,
    lastMessage: "¡Genial! ¿Nos vemos el sábado?",
  },
  {
    id: "2",
    userA: "Carlos R.",
    itemA: "Set de acuarelas",
    userB: "Tú",
    itemB: "Colección de novelas",
    status: "propuesto" as const,
    lastMessage: "¿Te interesa este trato?",
  },
];

const statusConfig = {
  propuesto: { label: "Propuesto", icon: Clock, color: "text-warning" },
  aceptado: { label: "Aceptado", icon: CheckCircle2, color: "text-success" },
};

export default function TradesPage() {
  return (
    <AppLayout>
      <AppHeader title="Mis Tratos" />
      <main className="flex-1 p-4 md:p-6 space-y-4">
        {trades.map((trade, i) => {
          const sc = statusConfig[trade.status];
          return (
            <motion.div
              key={trade.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-card rounded-xl p-4 shadow-card border border-border/50 space-y-3"
            >
              <div className="flex items-center gap-2">
                <sc.icon className={`h-4 w-4 ${sc.color}`} />
                <span className={`text-xs font-medium ${sc.color}`}>{sc.label}</span>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="flex-1">
                  <p className="text-muted-foreground text-xs">{trade.userA}</p>
                  <p className="font-medium text-card-foreground">{trade.itemA}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                <div className="flex-1 text-right">
                  <p className="text-muted-foreground text-xs">{trade.userB}</p>
                  <p className="font-medium text-card-foreground">{trade.itemB}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary rounded-lg px-3 py-2">
                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{trade.lastMessage}</span>
              </div>
            </motion.div>
          );
        })}
      </main>
    </AppLayout>
  );
}
