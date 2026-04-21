import { cn } from "@/lib/utils";

const categories = [
  { id: "all", label: "Todos" },
  { id: "tech", label: "Tecnología" },
  { id: "books", label: "Libros" },
  { id: "clothing", label: "Ropa" },
  { id: "home", label: "Hogar" },
  { id: "sports", label: "Deportes" },
];

interface CategoryFilterProps {
  active: string;
  onChange: (id: string) => void;
}

export function CategoryFilter({ active, onChange }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onChange(cat.id)}
          className={cn(
            "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200",
            active === cat.id
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          )}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
}
