import { cn } from "@/lib/utils";

type Status = "disponible" | "reservado" | "intercambiado";

const statusConfig: Record<Status, { label: string; className: string }> = {
  disponible: { label: "Disponible", className: "bg-success/15 text-success" },
  reservado: { label: "Reservado", className: "bg-warning/15 text-warning" },
  intercambiado: { label: "Intercambiado", className: "bg-muted text-muted-foreground" },
};

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", config.className, className)}>
      {config.label}
    </span>
  );
}
