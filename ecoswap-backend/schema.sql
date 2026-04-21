
-- Tabla de Usuarios: Persona natural +18

CREATE TABLE users (

    id TEXT PRIMARY KEY,

    name TEXT NOT NULL,

    email TEXT UNIQUE NOT NULL,

    reputation_score REAL DEFAULT 5.0,

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP

);


-- Tabla de Items: Inventario ciudadano estructurado

CREATE TABLE items (

    id TEXT PRIMARY KEY,

    owner_id TEXT NOT NULL,

    title TEXT NOT NULL,

    description TEXT,

    category TEXT, -- Técnica y específica

    functional_status TEXT CHECK(functional_status IN ('excelente', 'bueno', 'reparable')),

    latitude REAL NOT NULL,

    longitude REAL NOT NULL,

    image_url TEXT,

    is_active INTEGER DEFAULT 1, -- Campo para activar/desactivar items

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (owner_id) REFERENCES users(id)

);

-- Índices para mejorar rendimiento de consultas geográficas
CREATE INDEX idx_items_location ON items(latitude, longitude);
CREATE INDEX idx_items_active_location ON items(is_active, latitude, longitude);
CREATE INDEX idx_items_owner ON items(owner_id);
CREATE INDEX idx_items_category ON items(category);
-- Tabla para gestionar el proceso de Solicitud de Trueque (RF-02 extendido)
CREATE TABLE IF NOT EXISTS trades (
    id TEXT PRIMARY KEY,
    item_id TEXT NOT NULL,
    requester_id TEXT NOT NULL, -- Usuario que quiere el ítem
    owner_id TEXT NOT NULL,     -- Usuario que posee el ítem
    status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'completed', 'cancelled'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(id)
);

-- Tabla para el Algoritmo de Confianza (Figura 2: Actualizar Reputación P2P)
CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    trade_id TEXT NOT NULL,
    reviewer_id TEXT NOT NULL,
    reviewed_user_id TEXT NOT NULL,
    rating REAL CHECK(rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trade_id) REFERENCES trades(id)
);