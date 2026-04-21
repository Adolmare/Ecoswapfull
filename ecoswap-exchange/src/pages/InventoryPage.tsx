import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { AppLayout } from "@/components/templates/AppLayout";
import { AppHeader } from "@/components/organisms/AppHeader";
import { ItemCard } from "@/components/molecules/ItemCard";
import { CategoryFilter } from "@/components/molecules/CategoryFilter";
import { AddItemDialog } from "@/components/organisms/AddItemDialog";
import { getUserInventory, mapItemToItemData } from "@/lib/api";
import { toast } from "sonner";

const categoryMap: Record<string, string> = {
  tech: "Tecnología",
  books: "Libros",
  clothing: "Ropa",
  home: "Hogar",
  sports: "Deportes",
};

export default function InventoryPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const userId = localStorage.getItem('user_id'); // Asumiendo que se guarda aquí tras login

  useEffect(() => {
    if (userId) {
      const loadInventory = async () => {
        try {
          const inventory = await getUserInventory(userId);
          const mappedItems = inventory.map(item => mapItemToItemData(item));
          setItems(mappedItems);
        } catch (error) {
          toast.error("Error al cargar tu inventario");
        } finally {
          setLoading(false);
        }
      };
      loadInventory();
    } else {
      toast.error("Usuario no autenticado");
      setLoading(false);
    }
  }, [userId]);

  const filtered = activeCategory === "all"
    ? items
    : items.filter(item => item.category === categoryMap[activeCategory]);

  const available = items.filter(i => i.status === "disponible").length;
  const reserved = items.filter(i => i.status === "reservado").length;
  const exchanged = items.filter(i => i.status === "intercambiado").length;

  return (
    <AppLayout>
      <AppHeader title="Mi Inventario" />
      <main className="flex-1 p-4 md:p-6 space-y-5 relative">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Disponibles", value: available, color: "text-primary" },
            { label: "En trato", value: reserved, color: "text-accent" },
            { label: "Intercambiados", value: exchanged, color: "text-muted-foreground" },
          ].map(stat => (
            <div key={stat.label} className="bg-card rounded-xl p-4 shadow-card border border-border/50">
              <p className={`text-2xl font-display font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        <CategoryFilter active={activeCategory} onChange={setActiveCategory} />

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-square bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map(item => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {/* FAB with Dialog */}
        <AddItemDialog />
      </main>
    </AppLayout>
  );
}
