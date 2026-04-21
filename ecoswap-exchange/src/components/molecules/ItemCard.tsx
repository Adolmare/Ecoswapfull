import { Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { StatusBadge } from "@/components/atoms/StatusBadge";
import { EcoScore } from "@/components/atoms/EcoScore";
import { cn } from "@/lib/utils";

export interface ItemData {
  id: string;
  title: string;
  description?: string;
  image: string;
  category: string;
  status: "disponible" | "reservado" | "intercambiado";
  ecoScore: "bajo" | "medio" | "alto";
  owner?: string;
  distance?: string;
  latitude?: number;
  longitude?: number;
}

interface ItemCardProps {
  item: ItemData;
  onLike?: (id: string) => void;
  showOwner?: boolean;
  className?: string;
}

export function ItemCard({ item, onLike, showOwner = false, className }: ItemCardProps) {
  const [liked, setLiked] = useState(false);

  const handleLike = () => {
    setLiked(!liked);
    if (!liked && onLike) onLike(item.id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "group relative rounded-xl bg-card shadow-card overflow-hidden border border-border/50 hover:shadow-elevated transition-shadow duration-300",
        className
      )}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img src={item.image} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute top-2.5 left-2.5">
          <StatusBadge status={item.status} />
        </div>
      </div>

      {/* Content */}
      <div className="p-3.5">
        <p className="text-xs text-muted-foreground mb-1">{item.category}</p>
        <h3 className="font-medium text-sm text-card-foreground leading-tight truncate">{item.title}</h3>
        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{item.description}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
          <EcoScore level={item.ecoScore} />
          {showOwner && item.owner && (
            <span className="text-xs text-muted-foreground">{item.owner}</span>
          )}
          {showOwner && item.distance && (
            <span className="text-xs text-muted-foreground">{item.distance}</span>
          )}
        </div>

        {/* Like button - visible below content */}
        {onLike && (
          <div className="mt-3 pt-3 border-t border-border/50">
            <button
              onClick={handleLike}
              className={cn(
                "flex items-center gap-2 w-full justify-center py-2 rounded-lg text-sm font-medium transition-all duration-200",
                liked
                  ? "bg-accent/15 text-accent"
                  : "bg-muted/50 text-muted-foreground hover:bg-accent/10 hover:text-accent"
              )}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={liked ? "liked" : "unliked"}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.5 }}
                  transition={{ type: "spring", stiffness: 400, damping: 15 }}
                >
                  <Heart className={cn("h-4 w-4", liked && "fill-current")} />
                </motion.div>
              </AnimatePresence>
              {liked ? "¡Te interesa!" : "Me interesa"}
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
