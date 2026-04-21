import { useState, useEffect } from "react";
import { MapPin } from "lucide-react";
import { AppLayout } from "@/components/templates/AppLayout";
import { AppHeader } from "@/components/organisms/AppHeader";
import { ItemCard } from "@/components/molecules/ItemCard";
import { CategoryFilter } from "@/components/molecules/CategoryFilter";
import { getNearbyItems, mapItemToItemData } from "@/lib/api";
import { toast } from "sonner";

const categoryMap: Record<string, string> = {
  tech: "Tecnología",
  books: "Libros",
  clothing: "Ropa",
  home: "Hogar",
  sports: "Deportes",
};

export default function ExplorePage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapUrl, setMapUrl] = useState<string | null>(null);

  useEffect(() => {
    const getLocation = () => {
      if (!navigator.geolocation) {
        toast.error("Geolocalización no soportada");
        setLoading(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          setMapUrl(getMapUrl(latitude, longitude));

          try {
            const nearbyItems = await getNearbyItems(latitude, longitude, 5); // 5km radius
            const mappedItems = nearbyItems.map(item => mapItemToItemData(item, undefined, { lat: latitude, lng: longitude }));
            setItems(mappedItems);
          } catch (error) {
            toast.error("Error al cargar artículos cercanos");
          } finally {
            setLoading(false);
          }
        },
        () => {
          toast.error("No se pudo obtener tu ubicación");
          setLoading(false);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    };

    getLocation();
  }, []);

  const getMapUrl = (lat: number, lng: number) => {
    const delta = 0.03;
    const left = lng - delta;
    const right = lng + delta;
    const top = lat + delta;
    const bottom = lat - delta;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${lat}%2C${lng}`;
  };

  const filtered = activeCategory === "all"
    ? items
    : items.filter(item => item.category === categoryMap[activeCategory]);

  const handleLike = (id: string) => {
    const item = items.find(i => i.id === id);
    if (item) {
      toast.success(`¡Te interesa "${item.title}"!`, {
        description: `Notificaremos al propietario ${item.owner}`,
      });
    }
  };

  return (
    <AppLayout>
      <AppHeader title="Explorar" />
      <main className="flex-1 p-4 md:p-6 space-y-5">
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary rounded-xl px-4 py-3">
              <MapPin className="h-4 w-4 text-primary shrink-0" />
              <span>Mostrando artículos cercanos a tu ubicación actual</span>
            </div>

            <CategoryFilter active={activeCategory} onChange={setActiveCategory} />

            {mapUrl && (
              <div className="overflow-hidden rounded-3xl border border-border/70 bg-muted">
                <iframe
                  title="Mapa de ubicación"
                  src={mapUrl}
                  className="h-64 w-full"
                />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl bg-card border border-border/50 p-4 shadow-card">
              <p className="text-sm text-muted-foreground">Ubicación</p>
              <p className="font-medium text-foreground">
                {userLocation ? `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}` : "Cargando ubicación..."}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Los artículos se actualizan en tiempo real desde tu backend y solo muestran los ítems cercanos.
              </p>
            </div>

            <div className="grid gap-3">
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="h-24 rounded-3xl bg-muted animate-pulse" />
                ))
              ) : filtered.length > 0 ? (
                filtered.slice(0, 3).map(item => (
                  <div key={item.id} className="rounded-3xl bg-card border border-border/50 p-4 shadow-card">
                    <p className="text-sm font-medium text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{item.category}</span>
                      <span>{item.distance ?? "—"}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-3xl bg-card border border-border/50 p-4 shadow-card text-sm text-muted-foreground">
                  No se encontraron artículos cerca de tu ubicación.
                </div>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-square bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map(item => (
              <ItemCard key={item.id} item={item} onLike={handleLike} showOwner />
            ))}
          </div>
        )}
      </main>
    </AppLayout>
  );
}
