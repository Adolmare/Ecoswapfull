const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787';

interface Item {
  id: string;
  owner_id: string;
  title: string;
  description?: string;
  category: string;
  functional_status?: string;
  latitude: number;
  longitude: number;
  image_url?: string | null;
  created_at: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  reputation_score: number;
  created_at: string;
}

interface Trade {
  id: string;
  item_id: string;
  requester_id: string;
  owner_id: string;
  status: string;
  created_at: string;
}

interface Review {
  id: string;
  trade_id: string;
  reviewer_id: string;
  reviewed_user_id: string;
  rating: number;
  comment?: string;
  created_at: string;
}

// Función para obtener headers con JWT si está disponible
export const getHeaders = () => {
  const token = localStorage.getItem('supabase_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const verifySession = async (): Promise<boolean> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/verify`, {
    headers: getHeaders(),
  });
  return response.ok;
};

// POST /api/items: Registrar un nuevo item
export const createItem = async (item: {
  owner_id: string;
  title: string;
  description?: string;
  category: string;
  status: string; // functional_status
  lat: number;
  lng: number;
}): Promise<{ success: boolean; id?: string }> => {
  const response = await fetch(`${API_BASE_URL}/api/items`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(item),
  });
  return response.json();
};

// GET /api/items/nearby: Obtener items cercanos
export const getNearbyItems = async (lat: number, lng: number, radiusKm: number = 5): Promise<Item[]> => {
  const response = await fetch(`${API_BASE_URL}/api/items/nearby?lat=${lat}&lng=${lng}&radius=${radiusKm}`, {
    headers: getHeaders(),
  });
  const data = await response.json();
  return data;
};

// GET /api/inventory/:userId: Obtener inventario del usuario
export const getUserInventory = async (userId: string): Promise<Item[]> => {
  const response = await fetch(`${API_BASE_URL}/api/inventory/${userId}`, {
    headers: getHeaders(),
  });
  const data = await response.json();
  return data;
};

// POST /api/trades: Crear un trade
export const createTrade = async (trade: {
  item_id: string;
  requester_id: string;
  owner_id: string;
}): Promise<{ success: boolean; trade_id?: string }> => {
  const response = await fetch(`${API_BASE_URL}/api/trades`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(trade),
  });
  return response.json();
};

// POST /api/trades/:id/complete: Completar trade y actualizar reputación
export const completeTrade = async (
  tradeId: string,
  review: {
    rating: number;
    reviewer_id: string;
    reviewed_user_id: string;
  }
): Promise<{ success: boolean; message?: string }> => {
  const response = await fetch(`${API_BASE_URL}/api/trades/${tradeId}/complete`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(review),
  });
  return response.json();
};

const toKilometers = (meters: number) => `${(meters / 1000).toFixed(1)} km`;

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const R = 6371000; // metros
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Función para mapear Item de DB a ItemData del frontend
export const mapItemToItemData = (item: Item, user?: User, baseLocation?: { lat: number; lng: number }): any => {
  const distance = baseLocation
    ? toKilometers(calculateDistance(baseLocation.lat, baseLocation.lng, item.latitude, item.longitude))
    : undefined;

  return {
    id: item.id,
    title: item.title,
    description: item.description || "Sin descripción disponible",
    image: item.image_url || "/placeholder.jpg",
    category: item.category,
    status: item.functional_status === 'excelente' ? 'disponible' : item.functional_status === 'bueno' ? 'disponible' : 'reservado',
    ecoScore: item.functional_status === 'excelente' ? 'alto' : item.functional_status === 'bueno' ? 'medio' : 'bajo',
    owner: user?.name || item.owner_id || 'Usuario local',
    distance,
    latitude: item.latitude,
    longitude: item.longitude,
  };
};

// GET user by id
export const getUser = async (userId: string): Promise<User> => {
  // Asumiendo que hay un endpoint, pero como no está en backend, quizás usar Supabase directamente
  // Por ahora, placeholder
  return { id: userId, name: 'Usuario', email: 'user@example.com', reputation_score: 4.0, created_at: new Date().toISOString() };
};