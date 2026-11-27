import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocket, WebSocketServer } from 'ws';
import {
  CATALOG_ITEMS,
  CATEGORIES,
  findCatalogItemById,
} from './src/data/catalog.ts';
import {
  createOrderWithItems,
  getAllChatRoomsSummary,
  getChatMessages,
  getNotificationsForUser,
  getOrderByTrackingCode,
  getOrdersForUser,
  markNotificationRead,
  OrderStatus,
  saveChatMessage,
  updateOrderStage,
} from './src/db/orders.ts';
import { getOrCreateUser, updateUserPreferences } from './src/db/users.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import {
  AuthRequest,
  isStudioAdmin,
  requireAuth,
  STUDIO_OWNER_EMAIL,
} from './src/middleware/auth.ts';

dotenv.config();

const PORT = 3000;
const app = express();
app.use(express.json({ limit: '1mb' }));

// WebSocket Connection Registry
interface AuthedSocket {
  ws: WebSocket;
  uid?: string;
  isAdmin?: boolean;
  watchedCodes: Set<string>;
}

const socketMeta = new Map<WebSocket, AuthedSocket>();
const socketsByUid = new Map<string, Set<WebSocket>>();
const adminSockets = new Set<WebSocket>();
const trackingWatchers = new Map<string, Set<WebSocket>>();

function sendJson(ws: WebSocket, payload: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastToUser(uid: string, payload: unknown) {
  const set = socketsByUid.get(uid);
  if (set) {
    for (const client of set) {
      sendJson(client, payload);
    }
  }
}

function broadcastToAdmins(payload: unknown) {
  for (const client of adminSockets) {
    sendJson(client, payload);
  }
}

function broadcastToOrderWatchers(trackingCode: string, payload: unknown) {
  const set = trackingWatchers.get(trackingCode.toUpperCase());
  if (set) {
    for (const client of set) {
      sendJson(client, payload);
    }
  }
}

function normalizeCameroonPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  const local = digits.startsWith('237') ? digits.slice(3) : digits;
  if (!/^6\d{8}$/.test(local)) {
    return null;
  }
  return `+237${local}`;
}

function validateMobileMoneyOperator(
  normalizedPhone: string,
  method: 'orange_money' | 'mtn_momo'
): boolean {
  const local = normalizedPhone.replace('+237', '');
  const prefix2 = Number(local.slice(0, 2));
  const prefix3 = Number(local.slice(0, 3));
  if (method === 'orange_money') {
    return prefix2 === 69 || (prefix3 >= 655 && prefix3 <= 659);
  }
  if (method === 'mtn_momo') {
    return (
      prefix2 === 67 ||
      prefix2 === 68 ||
      (prefix3 >= 650 && prefix3 <= 654)
    );
  }
  return true;
}

// Public Catalog Endpoint
app.get('/api/catalog', (req, res) => {
  const category =
    typeof req.query.category === 'string' ? req.query.category : '';
  const search = typeof req.query.q === 'string' ? req.query.q.toLowerCase() : '';
  const style = typeof req.query.style === 'string' ? req.query.style : '';

  let items = CATALOG_ITEMS;
  if (category && category !== 'all') {
    items = items.filter((item) => item.category === category);
  }
  if (style && style !== 'all') {
    items = items.filter((item) => item.motifStyle === style);
  }
  if (search.trim()) {
    const q = search.trim();
    items = items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.clientSector.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.motifStyle.toLowerCase().includes(q)
    );
  }

  res.json({
    categories: CATEGORIES,
    total: items.length,
    items,
  });
});

// Public Sanitized Order Tracking Endpoint (no PII exposed)
app.get('/api/orders/track/:code', async (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  if (!/^NTC-[A-Z0-9\-]{4,24}$/.test(code)) {
    return res.status(400).json({ error: 'Format de code de suivi invalide.' });
  }

  try {
    const tracked = await getOrderByTrackingCode(code);
    if (!tracked) {
      return res.status(404).json({ error: 'Aucune commande trouvée avec ce code.' });
    }

    res.json({
      trackingCode: tracked.trackingCode,
      customerFirstName: tracked.customerName.split(' ')[0] || 'Client',
      paymentMethod: tracked.paymentMethod,
      paymentStatus: tracked.paymentStatus,
      status: tracked.status,
      totalAmountXaf: tracked.totalAmountXaf,
      estimatedDelivery: tracked.estimatedDelivery,
      createdAt: tracked.createdAt,
      updatedAt: tracked.updatedAt,
      items: tracked.items,
      events: tracked.events,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erreur serveur.';
    res.status(500).json({ error: msg });
  }
});

// Authenticated User Sync
app.post('/api/auth/sync', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || '';
    const displayName =
      typeof req.user!.name === 'string'
        ? req.user!.name
        : email.split('@')[0] || 'Client NTACE';

    const profile = await getOrCreateUser(uid, email, displayName);
    res.json({
      profile,
      isAdmin: isStudioAdmin(req.user),
      studioOwnerEmail: STUDIO_OWNER_EMAIL,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erreur de synchronisation.';
    res.status(500).json({ error: msg });
  }
});

// Update Client Notification Preferences
app.patch(
  '/api/users/preferences',
  requireAuth,
  async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const { phone, notificationSms, notificationEmail } = req.body ?? {};
      let normalizedPhone: string | undefined = undefined;
      if (typeof phone === 'string' && phone.trim()) {
        const checked = normalizeCameroonPhone(phone);
        if (!checked) {
          return res.status(400).json({
            error: 'Numéro Cameroun invalide (format attendu : 6XXXXXXXX).',
          });
        }
        normalizedPhone = checked;
      }

      const updated = await updateUserPreferences(uid, {
        ...(normalizedPhone !== undefined ? { phone: normalizedPhone } : {}),
        ...(typeof notificationSms === 'boolean' ? { notificationSms } : {}),
        ...(typeof notificationEmail === 'boolean'
          ? { notificationEmail }
          : {}),
      });
      res.json({ profile: updated });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur mise à jour.';
      res.status(500).json({ error: msg });
    }
  }
);

// List Authenticated Client Orders (or All Orders for Studio Admin)
app.get('/api/orders', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const admin = isStudioAdmin(req.user);
    const list = await getOrdersForUser(uid, admin);
    res.json({ orders: list, isAdmin: admin });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erreur récupération commandes.';
    res.status(500).json({ error: msg });
  }
});

// Create Order & Process Orange Money / MTN MoMo Cameroun Payment
app.post('/api/orders', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || '';
    const displayName =
      typeof req.user!.name === 'string' ? req.user!.name : 'Client NTACE';

    const dbUser = await getOrCreateUser(uid, email, displayName);

    const {
      customerName,
      customerPhone,
      paymentMethod,
      paymentPhone,
      briefNotes,
      items,
    } = req.body ?? {};

    if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
      return res.status(400).json({
        error: 'Votre panier doit contenir entre 1 et 20 créations.',
      });
    }

    if (
      typeof customerName !== 'string' ||
      customerName.trim().length < 2 ||
      customerName.trim().length > 100
    ) {
      return res.status(400).json({ error: 'Nom complet requis (2 à 100 caractères).' });
    }

    const validMethods = ['orange_money', 'mtn_momo', 'free_cv'];
    if (typeof paymentMethod !== 'string' || !validMethods.includes(paymentMethod)) {
      return res.status(400).json({ error: 'Mode de paiement non supporté.' });
    }

    const normalizedCustomerPhone = normalizeCameroonPhone(
      String(customerPhone || '')
    );
    if (!normalizedCustomerPhone) {
      return res.status(400).json({
        error:
          'Veuillez saisir un numéro WhatsApp / téléphone Cameroun valide (ex: 653660293).',
      });
    }

    // Recompute authoritative total strictly on the server from CATALOG_ITEMS
    let serverTotalXaf = 0;
    let maxHours = 0;
    const verifiedItems: Array<{
      productId: string;
      productTitle: string;
      category: string;
      unitPriceXaf: number;
      quantity: number;
      customText?: string;
    }> = [];

    for (const rawItem of items) {
      if (!rawItem || typeof rawItem.productId !== 'string') {
        return res.status(400).json({ error: 'Article invalide dans le panier.' });
      }
      const catalogItem = findCatalogItemById(rawItem.productId);
      if (!catalogItem) {
        return res.status(400).json({
          error: `Création introuvable dans le catalogue : ${rawItem.productId}`,
        });
      }
      const qty = Math.max(1, Math.min(10, Number(rawItem.quantity) || 1));
      serverTotalXaf += catalogItem.priceXaf * qty;
      if (catalogItem.deliveryHours > maxHours) {
        maxHours = catalogItem.deliveryHours;
      }
      verifiedItems.push({
        productId: catalogItem.id,
        productTitle: `${catalogItem.code} · ${catalogItem.title}`,
        category: catalogItem.category,
        unitPriceXaf: catalogItem.priceXaf,
        quantity: qty,
        customText:
          typeof rawItem.customText === 'string'
            ? rawItem.customText.slice(0, 300)
            : undefined,
      });
    }

    let normalizedPaymentPhone = normalizedCustomerPhone;
    if (serverTotalXaf > 0) {
      if (paymentMethod === 'free_cv') {
        return res.status(400).json({
          error: 'Un paiement Orange Money ou MTN MoMo est requis pour cette commande.',
        });
      }
      const checkedPayPhone = normalizeCameroonPhone(String(paymentPhone || ''));
      if (!checkedPayPhone) {
        return res.status(400).json({
          error: 'Numéro Mobile Money invalide (format Cameroun : 6XXXXXXXX).',
        });
      }
      if (
        !validateMobileMoneyOperator(
          checkedPayPhone,
          paymentMethod as 'orange_money' | 'mtn_momo'
        )
      ) {
        return res.status(400).json({
          error:
            paymentMethod === 'orange_money'
              ? 'Ce numéro ne correspond pas à un préfixe Orange Money Cameroun (69X ou 655–659).'
              : 'Ce numéro ne correspond pas à un préfixe MTN MoMo Cameroun (67X, 68X ou 650–654).',
        });
      }
      normalizedPaymentPhone = checkedPayPhone;
    }

    const randomCode = crypto.randomBytes(2).toString('hex').toUpperCase();
    const trackingCode = `NTC-2026-${randomCode}${String(Date.now()).slice(-2)}`;
    const refPrefix =
      serverTotalXaf === 0
        ? 'FREE-CV'
        : paymentMethod === 'orange_money'
          ? 'OM-CM'
          : 'MTN-CM';
    const paymentReference = `${refPrefix}-${crypto
      .randomBytes(4)
      .toString('hex')
      .toUpperCase()}`;

    const estimatedDelivery =
      maxHours === 0
        ? 'Immédiat (téléchargement libre)'
        : `${maxHours}h ouvrées · Livraison numérique HD`;

    const created = await createOrderWithItems({
      userId: dbUser.id,
      userUid: uid,
      trackingCode,
      customerName: customerName.trim(),
      customerEmail: email,
      customerPhone: normalizedCustomerPhone,
      paymentMethod:
        serverTotalXaf === 0
          ? 'free_cv'
          : (paymentMethod as 'orange_money' | 'mtn_momo'),
      paymentPhone: normalizedPaymentPhone,
      paymentReference,
      totalAmountXaf: serverTotalXaf,
      briefNotes:
        typeof briefNotes === 'string' ? briefNotes.trim().slice(0, 1200) : '',
      estimatedDelivery,
      items: verifiedItems,
    });

    broadcastToUser(uid, {
      type: 'notification:new',
      notification: created.notification,
    });
    broadcastToAdmins({
      type: 'order:created',
      order: created.order,
    });

    res.status(201).json({
      order: {
        ...created.order,
        items: verifiedItems,
        events: [created.event],
      },
      notification: created.notification,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erreur création commande.';
    res.status(500).json({ error: msg });
  }
});

// Update Order Stage (Studio Admin or Client Confirming Delivery)
app.patch(
  '/api/orders/:trackingCode/status',
  requireAuth,
  async (req: AuthRequest, res) => {
    try {
      const code = String(req.params.trackingCode || '').trim().toUpperCase();
      const { status, note } = req.body ?? {};
      const validStatuses: OrderStatus[] = [
        'received',
        'sketching',
        'designing',
        'review',
        'delivered',
      ];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Statut de commande invalide.' });
      }

      const existing = await getOrderByTrackingCode(code);
      if (!existing) {
        return res.status(404).json({ error: 'Commande introuvable.' });
      }

      const admin = isStudioAdmin(req.user);
      const isOwnerConfirming =
        existing.userUid === req.user!.uid &&
        existing.status === 'review' &&
        status === 'delivered';

      if (!admin && !isOwnerConfirming) {
        return res.status(403).json({
          error: "Seul l'atelier NTACE peut faire avancer cette étape.",
        });
      }

      const updated = await updateOrderStage(
        code,
        status as OrderStatus,
        typeof note === 'string' ? note.slice(0, 300) : undefined
      );
      if (!updated) {
        return res.status(404).json({ error: 'Commande introuvable.' });
      }

      broadcastToUser(updated.order.userUid, {
        type: 'order:updated',
        trackingCode: updated.order.trackingCode,
        status: updated.order.status,
        event: updated.event,
      });
      broadcastToUser(updated.order.userUid, {
        type: 'notification:new',
        notification: updated.notification,
      });
      broadcastToOrderWatchers(updated.order.trackingCode, {
        type: 'order:updated',
        trackingCode: updated.order.trackingCode,
        status: updated.order.status,
        event: updated.event,
      });

      res.json(updated);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur mise à jour.';
      res.status(500).json({ error: msg });
    }
  }
);

// Live Support Chat Endpoints
app.get('/api/chat/rooms', requireAuth, async (req: AuthRequest, res) => {
  if (!isStudioAdmin(req.user)) {
    return res.status(403).json({ error: 'Accès réservé au studio.' });
  }
  try {
    const messages = await getAllChatRoomsSummary();
    const roomsMap = new Map<
      string,
      { roomUid: string; lastMessage: string; senderName: string; updatedAt: Date }
    >();
    for (const m of messages) {
      if (!roomsMap.has(m.roomUid)) {
        roomsMap.set(m.roomUid, {
          roomUid: m.roomUid,
          lastMessage: m.message,
          senderName: m.senderName,
          updatedAt: m.createdAt,
        });
      }
    }
    res.json({ rooms: Array.from(roomsMap.values()) });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erreur chargement fils.';
    res.status(500).json({ error: msg });
  }
});

app.get('/api/chat', requireAuth, async (req: AuthRequest, res) => {
  try {
    const admin = isStudioAdmin(req.user);
    const requestedRoom =
      typeof req.query.roomUid === 'string' && req.query.roomUid.trim()
        ? req.query.roomUid.trim()
        : req.user!.uid;

    if (!admin && requestedRoom !== req.user!.uid) {
      return res.status(403).json({ error: 'Accès non autorisé à ce fil.' });
    }

    const messages = await getChatMessages(requestedRoom);
    res.json({ roomUid: requestedRoom, messages });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erreur chargement chat.';
    res.status(500).json({ error: msg });
  }
});

app.post('/api/chat', requireAuth, async (req: AuthRequest, res) => {
  try {
    const admin = isStudioAdmin(req.user);
    const { message, roomUid, orderTrackingCode } = req.body ?? {};
    if (
      typeof message !== 'string' ||
      message.trim().length < 1 ||
      message.trim().length > 1000
    ) {
      return res.status(400).json({
        error: 'Le message doit contenir entre 1 et 1000 caractères.',
      });
    }

    const targetRoom =
      admin && typeof roomUid === 'string' && roomUid.trim()
        ? roomUid.trim()
        : req.user!.uid;

    const senderRole: 'client' | 'studio' =
      admin && targetRoom !== req.user!.uid ? 'studio' : 'client';

    const senderName =
      senderRole === 'studio'
        ? 'Atelier NTACE'
        : typeof req.user!.name === 'string'
          ? req.user!.name
          : req.user!.email || 'Client';

    const saved = await saveChatMessage({
      roomUid: targetRoom,
      senderUid: req.user!.uid,
      senderName,
      senderRole,
      orderTrackingCode:
        typeof orderTrackingCode === 'string'
          ? orderTrackingCode.trim().slice(0, 32)
          : undefined,
      message: message.trim(),
    });

    broadcastToUser(targetRoom, {
      type: 'chat:message',
      message: saved,
    });
    broadcastToAdmins({
      type: 'chat:message',
      message: saved,
    });

    res.status(201).json({ message: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erreur envoi message.';
    res.status(500).json({ error: msg });
  }
});

// Personalized Notifications Endpoints
app.get('/api/notifications', requireAuth, async (req: AuthRequest, res) => {
  try {
    const list = await getNotificationsForUser(req.user!.uid);
    res.json({ notifications: list });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Erreur notifications.';
    res.status(500).json({ error: msg });
  }
});

app.patch(
  '/api/notifications/:id/read',
  requireAuth,
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identifiant invalide.' });
    }
    try {
      const updated = await markNotificationRead(id, req.user!.uid);
      if (!updated) {
        return res.status(404).json({ error: 'Notification introuvable.' });
      }
      res.json({ notification: updated });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur mise à jour.';
      res.status(500).json({ error: msg });
    }
  }
);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

async function startServer() {
  const server = http.createServer(app);

  // Attach WebSocket Server on /ws
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    const meta: AuthedSocket = {
      ws,
      watchedCodes: new Set(),
    };
    socketMeta.set(ws, meta);

    ws.on('message', async (raw) => {
      try {
        const parsed = JSON.parse(raw.toString());
        if (!parsed || typeof parsed.type !== 'string') return;

        if (parsed.type === 'auth' && typeof parsed.token === 'string') {
          const decoded = await adminAuth.verifyIdToken(parsed.token);
          meta.uid = decoded.uid;
          meta.isAdmin = isStudioAdmin(decoded);

          if (!socketsByUid.has(decoded.uid)) {
            socketsByUid.set(decoded.uid, new Set());
          }
          socketsByUid.get(decoded.uid)!.add(ws);
          if (meta.isAdmin) {
            adminSockets.add(ws);
          }
          sendJson(ws, {
            type: 'auth:ok',
            uid: decoded.uid,
            isAdmin: meta.isAdmin,
          });
        } else if (
          parsed.type === 'watch_order' &&
          typeof parsed.trackingCode === 'string'
        ) {
          const code = parsed.trackingCode.trim().toUpperCase();
          if (/^NTC-[A-Z0-9\-]{4,24}$/.test(code)) {
            meta.watchedCodes.add(code);
            if (!trackingWatchers.has(code)) {
              trackingWatchers.set(code, new Set());
            }
            trackingWatchers.get(code)!.add(ws);
            sendJson(ws, { type: 'watch:ok', trackingCode: code });
          }
        }
      } catch {
        sendJson(ws, { type: 'error', error: 'Jeton ou requête invalide.' });
      }
    });

    ws.on('close', () => {
      const current = socketMeta.get(ws);
      if (current) {
        if (current.uid) {
          socketsByUid.get(current.uid)?.delete(ws);
        }
        if (current.isAdmin) {
          adminSockets.delete(ws);
        }
        for (const code of current.watchedCodes) {
          trackingWatchers.get(code)?.delete(ws);
        }
        socketMeta.delete(ws);
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`NTACE server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
