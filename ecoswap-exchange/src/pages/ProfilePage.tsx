import { AppLayout } from "@/components/templates/AppLayout";
import { AppHeader } from "@/components/organisms/AppHeader";
import { Leaf, Star, Package, ArrowUpDown } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { EcoScore } from "@/components/atoms/EcoScore";
import { supabase } from "@/lib/supabase";

export default function ProfilePage() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error("Logout error:", error);
    }
    localStorage.removeItem("user_session");
    localStorage.removeItem("supabase_token");
    localStorage.removeItem("user_id");
    navigate("/auth", { replace: true });
  };

  return (
    <AppLayout>
      <AppHeader title="Mi Perfil" />
      <main className="flex-1 p-4 md:p-6 space-y-6">
        {/* Avatar & info */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div className="h-16 w-16 rounded-2xl eco-gradient flex items-center justify-center text-primary-foreground font-display font-bold text-xl">
            ES
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-foreground">EcoSwapper</h2>
            <p className="text-sm text-muted-foreground">Miembro desde 2024</p>
            <EcoScore score={4.0} className="mt-1" />
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Package, label: "Artículos", value: "6", color: "text-primary" },
            { icon: ArrowUpDown, label: "Intercambios", value: "3", color: "text-accent" },
            { icon: Leaf, label: "CO₂ ahorrado", value: "12 kg", color: "text-success" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="bg-card rounded-xl p-4 shadow-card border border-border/50 text-center"
            >
              <stat.icon className={`h-5 w-5 mx-auto mb-1.5 ${stat.color}`} />
              <p className={`text-lg font-display font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Bio */}
        <div className="bg-card rounded-xl p-4 shadow-card border border-border/50">
          <h3 className="font-display font-semibold text-sm text-foreground mb-2">Bio</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Apasionado por la economía circular y el consumo consciente. Siempre buscando darle una segunda vida a los objetos. 🌱
          </p>
        </div>

        {/* Acciones */}
        <div className="pt-4">
          <Button variant="destructive" className="w-full" onClick={handleLogout}>
            Cerrar sesión
          </Button>
        </div>
      </main>
    </AppLayout>
  );
}
