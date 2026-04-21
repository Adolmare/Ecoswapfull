import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

type Level = "bajo" | "medio" | "alto";

const levelConfig: Record<Level, { leaves: number; label: string }> = {
  bajo: { leaves: 1, label: "Bajo" },
  medio: { leaves: 2, label: "Medio" },
  alto: { leaves: 3, label: "Alto" },
};

interface EcoScoreProps {
  level?: Level;
  score?: number; // reputation_score from backend
  className?: string;
}

export function EcoScore({ level, score, className }: EcoScoreProps) {
  let currentLevel: Level = level || "medio";
  if (score !== undefined) {
    if (score >= 4.5) currentLevel = "alto";
    else if (score >= 3.5) currentLevel = "medio";
    else currentLevel = "bajo";
  }
  const config = levelConfig[currentLevel];
  return (
    <div className={cn("flex items-center gap-1", className)}>
      {Array.from({ length: 3 }).map((_, i) => (
        <Leaf
          key={i}
          className={cn("h-3.5 w-3.5", i < config.leaves ? "text-primary fill-primary/20" : "text-muted")}
        />
      ))}
      <span className="text-xs text-muted-foreground ml-0.5">{config.label}</span>
    </div>
  );
}
