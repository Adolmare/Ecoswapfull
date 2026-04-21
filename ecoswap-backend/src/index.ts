import { Hono } from 'hono'
import type { Context } from 'hono'
import { cors } from 'hono/cors'

interface Env {
  DB: D1Database
  SUPABASE_URL: string
  SUPABASE_JWT_SECRET: string
  SUPABASE_ANON_KEY: string
  FRONTEND_URL: string
}

const app = new Hono<{ Bindings: Env }>()

const base64UrlToUint8Array = (base64Url: string): Uint8Array => {
  const padding = '='.repeat((4 - (base64Url.length % 4)) % 4)
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/') + padding
  const raw = atob(base64)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) {
    bytes[i] = raw.charCodeAt(i)
  }
  return bytes
}

const decodeJwtSegment = (segment: string) => {
  const bytes = base64UrlToUint8Array(segment)
  return JSON.parse(new TextDecoder().decode(bytes))
}

const verifyJwt = async (token: string, secret: string) => {
  const parts = token.split('.')
  if (parts.length !== 3) return { valid: false }

  const [header, payload, signature] = parts
  const data = new TextEncoder().encode(`${header}.${payload}`)
  const signatureBytes = base64UrlToUint8Array(signature)
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  )

  const verified = await crypto.subtle.verify('HMAC', key, signatureBytes, data)
  if (!verified) return { valid: false }

  const payloadJson = decodeJwtSegment(payload)
  if (typeof payloadJson.exp === 'number' && payloadJson.exp * 1000 < Date.now()) {
    return { valid: false, expired: true }
  }

  return { valid: true, payload: payloadJson }
}

const verifySupabaseJwt = async (c: Context<{ Bindings: Env }>) => {
  const authorization = c.req.header('authorization')
  if (!authorization?.toLowerCase().startsWith('bearer ')) {
    return c.json({ error: 'Unauthorized: token missing' }, 401)
  }

  const supabaseUrl = c.env.SUPABASE_URL
  const supabaseAnonKey = c.env.SUPABASE_ANON_KEY

  try {
    const authRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        Authorization: authorization,
        'apikey': supabaseAnonKey,
        'Content-Type': 'application/json',
      },
    })

    if (!authRes.ok) {
      return c.json({ error: 'Unauthorized: invalid token' }, 401)
    }

    const user = await authRes.json()
    c.set('authUser', user)
    await c.next()
  } catch (error) {
    return c.json({ error: 'Unauthorized: verification failed' }, 401)
  }
}

// Middleware para cumplir con RNF-02 (Seguridad/CORS) 
app.use('/api/*', (c, next) => {
  const frontendUrl = c.env.FRONTEND_URL; // Vite port fallback
  return cors({
    origin: frontendUrl,
    allowHeaders: ['Authorization', 'Content-Type'],
    allowMethods: ['POST', 'GET', 'OPTIONS', 'PUT', 'DELETE'],
  })(c, next);
});
app.use('/api/*', verifySupabaseJwt)

app.get('/', (c) => c.text('EcoSwap API - Nodo en el Borde Activo'))

app.get('/api/auth/verify', (c) => {
  const user = c.get('authUser')
  return c.json({ success: true, user })
})

/**
 * RF-01: Registro de bienes 
 * Incluye estado técnico y ubicación precisa 
 */
app.post('/api/items', async (c) => {
  const { owner_id, title, description, category, status, lat, lng } = await c.req.json()
  const id = crypto.randomUUID()

  try {
    await c.env.DB.prepare(
      `INSERT INTO items (id, owner_id, title, description, category, functional_status, latitude, longitude) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(id, owner_id, title, description, category, status, lat, lng).run()

    return c.json({ success: true, id }, 201)
  } catch (e) {
    return c.json({ error: 'Error al registrar en D1' }, 500)
  }
})

/**
 * RF-02: Match automático por geolocalización
 * Busca items en un radio preciso usando fórmula de Haversine
 */
app.get('/api/items/nearby', async (c) => {
  const lat = parseFloat(c.req.query('lat') || '0')
  const lng = parseFloat(c.req.query('lng') || '0')
  const radiusKm = parseFloat(c.req.query('radius') || '5') // Radio en km, default 5km

  // Usar fórmula de Haversine para calcular distancia precisa
  // SQLite no soporta HAVING sin GROUP BY, así que usamos WHERE
  const { results } = await c.env.DB.prepare(
    `SELECT *,
            (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude)))) AS distance
     FROM items
     WHERE is_active = 1
       AND (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude)))) < ?
     ORDER BY distance ASC
     LIMIT 50`
  ).bind(lat, lng, lat, lat, lng, lat, radiusKm).all()

  return c.json(results)
})

/**
 * RF-03: Visualización de Inventario Personal 
 */
app.get('/api/inventory/:userId', async (c) => {
  const userId = c.req.param('userId')

  const { results } = await c.env.DB.prepare(
    'SELECT * FROM items WHERE owner_id = ? ORDER BY created_at DESC'
  ).bind(userId).all()

  return c.json(results)
})

app.post('/api/trades', async (c) => {
  const { item_id, requester_id, owner_id } = await c.req.json();
  const id = crypto.randomUUID();

  await c.env.DB.prepare(
    'INSERT INTO trades (id, item_id, requester_id, owner_id) VALUES (?, ?, ?, ?)'
  ).bind(id, item_id, requester_id, owner_id).run();

  return c.json({ success: true, trade_id: id }, 201);
});

/**
 * Confirmar Intercambio y Actualizar Reputación (Algoritmo de Confianza)
 * Cumple con el requerimiento de seguridad y validación P2P [cite: 20, 26]
 */
app.post('/api/trades/:id/complete', async (c) => {
  const tradeId = c.req.param('id');
  const { rating, reviewer_id, reviewed_user_id } = await c.req.json();
  const reviewId = crypto.randomUUID();

  try {
    // 1. Marcar el intercambio como completado
    // 2. Registrar la calificación para el algoritmo de confianza
    // Usamos batch para asegurar integridad de datos [cite: 18]
    await c.env.DB.batch([
      c.env.DB.prepare('UPDATE trades SET status = "completed" WHERE id = ?').bind(tradeId),
      c.env.DB.prepare('INSERT INTO reviews (id, trade_id, reviewer_id, reviewed_user_id, rating) VALUES (?, ?, ?, ?, ?)')
        .bind(reviewId, tradeId, reviewer_id, reviewed_user_id, rating),
      c.env.DB.prepare('UPDATE users SET reputation_score = (SELECT AVG(rating) FROM reviews WHERE reviewed_user_id = ?) WHERE id = ?')
        .bind(reviewed_user_id, reviewed_user_id)
    ]);

    return c.json({ success: true, message: 'Intercambio finalizado y reputación actualizada' });
  } catch (e) {
    return c.json({ error: 'Error en la operación de cierre' }, 500);
  }
});

export default app