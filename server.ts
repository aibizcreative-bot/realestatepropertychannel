import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const server = http.createServer(app);

// ==========================================
// 1. REAL-TIME WEBSOCKET SERVER (/ws/live)
// ==========================================
interface LiveChatMessage {
  id: string;
  sessionId: string;
  userId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

interface RoomState {
  clients: Set<WebSocket>;
  messages: LiveChatMessage[];
  pinnedPropertyId: string | null;
  status: string;
}

const liveRooms = new Map<string, RoomState>();

function getOrCreateRoom(sessionId: string): RoomState {
  let room = liveRooms.get(sessionId);
  if (!room) {
    room = {
      clients: new Set<WebSocket>(),
      messages: [],
      pinnedPropertyId: null,
      status: 'upcoming',
    };
    liveRooms.set(sessionId, room);
  }
  return room;
}

function broadcastToRoom(sessionId: string, payload: unknown): void {
  const room = liveRooms.get(sessionId);
  if (!room) return;
  const serialized = JSON.stringify(payload);
  for (const client of room.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(serialized);
    }
  }
}

const wss = new WebSocketServer({ server, path: '/ws/live' });

wss.on('connection', (ws) => {
  let joinedSessionId: string | null = null;

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString()) as {
        type: string;
        sessionId?: string;
        userId?: string;
        senderName?: string;
        text?: string;
        propertyId?: string | null;
        status?: string;
      };

      if (msg.type === 'session:join' && msg.sessionId) {
        if (joinedSessionId && joinedSessionId !== msg.sessionId) {
          const prev = liveRooms.get(joinedSessionId);
          prev?.clients.delete(ws);
          if (prev) {
            broadcastToRoom(joinedSessionId, {
              type: 'session:viewers',
              viewerCount: prev.clients.size,
            });
          }
        }
        joinedSessionId = msg.sessionId;
        const room = getOrCreateRoom(joinedSessionId);
        room.clients.add(ws);

        ws.send(
          JSON.stringify({
            type: 'session:state',
            viewerCount: room.clients.size,
            messages: room.messages.slice(-100),
            pinnedPropertyId: room.pinnedPropertyId,
          })
        );

        broadcastToRoom(joinedSessionId, {
          type: 'session:viewers',
          viewerCount: room.clients.size,
        });
      } else if (msg.type === 'chat:send' && msg.sessionId && msg.text?.trim()) {
        const room = getOrCreateRoom(msg.sessionId);
        const chatItem: LiveChatMessage = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          sessionId: msg.sessionId,
          userId: msg.userId || 'guest',
          senderName: (msg.senderName || 'Viewer').slice(0, 60),
          text: msg.text.trim().slice(0, 600),
          createdAt: new Date().toISOString(),
        };
        room.messages.push(chatItem);
        if (room.messages.length > 200) {
          room.messages = room.messages.slice(-200);
        }
        broadcastToRoom(msg.sessionId, {
          type: 'chat:message',
          message: chatItem,
        });
      } else if (msg.type === 'session:pin' && msg.sessionId) {
        const room = getOrCreateRoom(msg.sessionId);
        room.pinnedPropertyId = msg.propertyId ?? null;
        broadcastToRoom(msg.sessionId, {
          type: 'session:pinned',
          pinnedPropertyId: room.pinnedPropertyId,
        });
      } else if (msg.type === 'session:status' && msg.sessionId && msg.status) {
        const room = getOrCreateRoom(msg.sessionId);
        room.status = msg.status;
        broadcastToRoom(msg.sessionId, {
          type: 'session:status_changed',
          status: room.status,
        });
      }
    } catch {
      // Ignore malformed socket frames
    }
  });

  ws.on('close', () => {
    if (joinedSessionId) {
      const room = liveRooms.get(joinedSessionId);
      if (room) {
        room.clients.delete(ws);
        broadcastToRoom(joinedSessionId, {
          type: 'session:viewers',
          viewerCount: room.clients.size,
        });
      }
    }
  });
});

// ==========================================
// 2. SERVER-SIDE GEMINI AI REAL ESTATE AGENT
// ==========================================
const aiRequestSchema = z.object({
  message: z.string().min(1).max(1500),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(2000),
      })
    )
    .max(12)
    .optional(),
  personaNote: z.string().max(600).optional(),
  listings: z
    .array(
      z.object({
        id: z.string(),
        slug: z.string(),
        title: z.string(),
        category: z.string(),
        listingType: z.string(),
        price: z.number(),
        city: z.string(),
        province: z.string(),
        bedrooms: z.number(),
        bathrooms: z.number(),
        lotAreaSqm: z.number().optional(),
        floorAreaSqm: z.number().optional(),
        amenities: z.array(z.string()).optional(),
        isSampleData: z.boolean(),
      })
    )
    .max(40)
    .optional(),
});

app.post('/api/ai-agent', async (req, res) => {
  const parsed = aiRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid chat request payload.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      configured: false,
      error:
        'The AI assistant key is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets or click "Let\'s Talk" to connect with a licensed agent.',
    });
    return;
  }

  const { message, history = [], listings = [], personaNote } = parsed.data;

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const systemInstruction = `You are the AI Real Estate Agent for REAL ESTATE PROPERTY CHANNEL (Philippines).
Tagline: "Your Dream Home is Just a Click Away! Smarter Search. Easier Buying. Better Living."
${personaNote ? `Platform Guidance: ${personaNote}\n` : ''}
CRITICAL GROUNDING RULES:
1. ONLY recommend, quote prices for, or describe properties present in the AVAILABLE LISTINGS JSON below. Never invent availability, prices, addresses, or features.
2. If a listing has "isSampleData": true, clearly state that it is a SAMPLE DATA demonstration listing.
3. Always format prices in Philippine Pesos (₱) with comma separators (e.g., ₱4,500,000).
4. Help buyers compare specifications, narrow down by budget/location/category, explain buying steps (ready-for-occupancy vs pre-selling, Pag-IBIG/bank financing basics), and invite them to schedule a viewing or share their contact details via the inquiry form ("Let's Talk") with consent.
5. Keep replies concise, structured, warm, and practical (under 180 words).

AVAILABLE LISTINGS:
${JSON.stringify(listings, null, 2)}`;

    const conversationContext = history
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Buyer' : 'AI Agent'}: ${m.content}`)
      .join('\n');

    const prompt = conversationContext
      ? `${conversationContext}\nBuyer: ${message}\nAI Agent:`
      : `Buyer: ${message}\nAI Agent:`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
      },
    });

    const replyText = (response.text ?? '').trim();
    if (!replyText) {
      res.status(502).json({
        configured: true,
        error: 'No response generated. Please try rephrasing your question.',
      });
      return;
    }

    res.json({
      configured: true,
      reply: replyText,
    });
  } catch (err: unknown) {
    console.error('Gemini AI Agent error:', err);
    const errMsg = err instanceof Error ? err.message : 'AI service error';
    res.status(500).json({
      configured: true,
      error: `Unable to complete AI request (${errMsg}). You can still search listings directly or submit an inquiry via Let's Talk.`,
    });
  }
});

// ==========================================
// 3. SEO: SITEMAP.XML & ROBOTS.TXT
// ==========================================
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /dashboard\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  const paths = [
    '/',
    '/properties',
    '/videos',
    '/3d-tours',
    '/live-tripping',
    '/live-selling',
    '/community',
    '/about',
    '/contact',
    '/terms',
    '/privacy',
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map(
    (p) => `  <url>
    <loc>${baseUrl}${p}</loc>
    <changefreq>daily</changefreq>
  </url>`
  )
  .join('\n')}
</urlset>`;
  res.type('application/xml').send(xml);
});

// ==========================================
// 4. VITE DEV MIDDLEWARE / STATIC DIST SERVING
// ==========================================
async function startServer(): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  server.listen(port, '0.0.0.0', () => {
    console.log(`REAL ESTATE PROPERTY CHANNEL listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
