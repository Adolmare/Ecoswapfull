import { ItemData } from "@/components/molecules/ItemCard";
import cameraImg from "@/assets/items/camera.jpg";
import booksImg from "@/assets/items/books.jpg";
import sneakersImg from "@/assets/items/sneakers.jpg";
import coffeeImg from "@/assets/items/coffee.jpg";
import backpackImg from "@/assets/items/backpack.jpg";
import plantImg from "@/assets/items/plant.jpg";

export const myInventory: ItemData[] = [
  { id: "1", title: "Cámara Canon AE-1", image: cameraImg, category: "Tecnología", status: "disponible", ecoScore: "alto" },
  { id: "2", title: "Colección de novelas clásicas", image: booksImg, category: "Libros", status: "disponible", ecoScore: "medio" },
  { id: "3", title: "Sneakers minimalistas", image: sneakersImg, category: "Ropa", status: "reservado", ecoScore: "medio" },
  { id: "4", title: "Cafetera Pour-Over", image: coffeeImg, category: "Hogar", status: "disponible", ecoScore: "bajo" },
  { id: "5", title: "Mochila de cuero vintage", image: backpackImg, category: "Ropa", status: "intercambiado", ecoScore: "alto" },
  { id: "6", title: "Suculenta en maceta artesanal", image: plantImg, category: "Hogar", status: "disponible", ecoScore: "bajo" },
];

export const exploreItems: ItemData[] = [
  { id: "e1", title: "Guitarra acústica Yamaha", image: backpackImg, category: "Deportes", status: "disponible", ecoScore: "alto", owner: "María L.", distance: "1.2 km" },
  { id: "e2", title: "Set de acuarelas profesional", image: plantImg, category: "Hogar", status: "disponible", ecoScore: "medio", owner: "Carlos R.", distance: "2.5 km" },
  { id: "e3", title: "Teclado mecánico RGB", image: cameraImg, category: "Tecnología", status: "disponible", ecoScore: "alto", owner: "Ana P.", distance: "0.8 km" },
  { id: "e4", title: "Novelas de ciencia ficción", image: booksImg, category: "Libros", status: "disponible", ecoScore: "bajo", owner: "Diego M.", distance: "3.1 km" },
  { id: "e5", title: "Zapatillas trail running", image: sneakersImg, category: "Ropa", status: "disponible", ecoScore: "medio", owner: "Lucía G.", distance: "1.8 km" },
  { id: "e6", title: "Lámpara de escritorio LED", image: coffeeImg, category: "Hogar", status: "disponible", ecoScore: "bajo", owner: "Pedro S.", distance: "4.2 km" },
];
