import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  chatMessages,
  notifications,
  orderEvents,
  orderItems,
  orders,
} from './schema.ts';

export type OrderStatus =
  | 'received'
  | 'sketching'
  | 'designing'
  | 'review'
  | 'delivered';

export const STAGE_LABELS: Record<
  OrderStatus,
  { title: string; description: string }
> = {
  received: {
    title: 'Commande reçue & Paiement vérifié',
    description:
      'Votre dossier créatif et la référence Mobile Money ont été validés par notre atelier.',
  },
  sketching: {
    title: 'Brief créatif & Esquisse Bantu',
    description:
      'Nos directeurs artistiques tracent les motifs géométriques et la composition typographique.',
  },
  designing: {
    title: 'Design & Typographie en cours',
    description:
      'Finalisation vectorielle, colorimétrie haute fidélité et déclinaisons graphiques.',
  },
  review: {
    title: 'Révision & Validation client',
    description:
      'Votre maquette haute définition est prête pour vos ajustements finaux.',
  },
  delivered: {
    title: 'Livraison finale HD',
    description:
      'Fichiers maîtres (SVG, PNG, PDF CMJN) livrés et archivés dans votre Espace Client.',
  },
};

export interface CreateOrderInput {
  userId: number;
  userUid: string;
  trackingCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: 'orange_money' | 'mtn_momo' | 'free_cv';
  paymentPhone: string;
  paymentReference: string;
  totalAmountXaf: number;
  briefNotes?: string;
  estimatedDelivery: string;
  items: Array<{
    productId: string;
    productTitle: string;
    category: string;
    unitPriceXaf: number;
    quantity: number;
    customText?: string;
  }>;
}

export async function createOrderWithItems(input: CreateOrderInput) {
  try {
    return await db.transaction(async (tx) => {
      const [createdOrder] = await tx
        .insert(orders)
        .values({
          trackingCode: input.trackingCode,
          userId: input.userId,
          userUid: input.userUid,
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
          paymentMethod: input.paymentMethod,
          paymentPhone: input.paymentPhone,
          paymentReference: input.paymentReference,
          paymentStatus: 'verified',
          status: 'received',
          totalAmountXaf: input.totalAmountXaf,
          briefNotes: input.briefNotes || null,
          estimatedDelivery: input.estimatedDelivery,
        })
        .returning();

      for (const item of input.items) {
        await tx.insert(orderItems).values({
          orderId: createdOrder.id,
          productId: item.productId,
          productTitle: item.productTitle,
          category: item.category,
          unitPriceXaf: item.unitPriceXaf,
          quantity: item.quantity,
          customText: item.customText || null,
        });
      }

      const initialStage = STAGE_LABELS.received;
      const [initialEvent] = await tx
        .insert(orderEvents)
        .values({
          orderId: createdOrder.id,
          stage: 'received',
          title: initialStage.title,
          description:
            input.paymentMethod === 'free_cv'
              ? 'Votre modèle CV Gratuit a été débloqué et enregistré dans votre espace.'
              : `${initialStage.description} Réf: ${input.paymentReference}.`,
        })
        .returning();

      const [createdNotif] = await tx
        .insert(notifications)
        .values({
          userUid: input.userUid,
          title: `Commande ${input.trackingCode} confirmée`,
          body:
            input.paymentMethod === 'free_cv'
              ? `Votre CV gratuit est prêt au téléchargement (${input.items.length} création).`
              : `Paiement sécurisé (${input.totalAmountXaf.toLocaleString('fr-FR')} FCFA) validé via ${
                  input.paymentMethod === 'orange_money'
                    ? 'Orange Money'
                    : 'MTN MoMo'
                }.`,
          category: input.paymentMethod === 'free_cv' ? 'order' : 'payment',
          trackingCode: input.trackingCode,
          isRead: false,
        })
        .returning();

      return {
        order: createdOrder,
        event: initialEvent,
        notification: createdNotif,
      };
    });
  } catch (error) {
    console.error('Database order creation failed:', error);
    throw new Error('Impossible de créer la commande pour le moment.', {
      cause: error,
    });
  }
}

export async function getOrdersForUser(userUid: string, isAdmin: boolean) {
  try {
    const orderRows = isAdmin
      ? await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(60)
      : await db
          .select()
          .from(orders)
          .where(eq(orders.userUid, userUid))
          .orderBy(desc(orders.createdAt))
          .limit(30);

    const enriched = await Promise.all(
      orderRows.map(async (order) => {
        const items = await db
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, order.id));
        const events = await db
          .select()
          .from(orderEvents)
          .where(eq(orderEvents.orderId, order.id))
          .orderBy(orderEvents.createdAt);
        return { ...order, items, events };
      })
    );
    return enriched;
  } catch (error) {
    console.error('Database getOrdersForUser failed:', error);
    throw new Error('Impossible de récupérer vos commandes.', { cause: error });
  }
}

export async function getOrderByTrackingCode(trackingCode: string) {
  try {
    const [order] = await db
      .select({
        id: orders.id,
        trackingCode: orders.trackingCode,
        userUid: orders.userUid,
        customerName: orders.customerName,
        paymentMethod: orders.paymentMethod,
        paymentStatus: orders.paymentStatus,
        status: orders.status,
        totalAmountXaf: orders.totalAmountXaf,
        estimatedDelivery: orders.estimatedDelivery,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .where(eq(orders.trackingCode, trackingCode.trim().toUpperCase()))
      .limit(1);

    if (!order) return null;

    const items = await db
      .select({
        id: orderItems.id,
        productId: orderItems.productId,
        productTitle: orderItems.productTitle,
        category: orderItems.category,
        unitPriceXaf: orderItems.unitPriceXaf,
        quantity: orderItems.quantity,
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    const events = await db
      .select()
      .from(orderEvents)
      .where(eq(orderEvents.orderId, order.id))
      .orderBy(orderEvents.createdAt);

    return { ...order, items, events };
  } catch (error) {
    console.error('Database getOrderByTrackingCode failed:', error);
    throw new Error('Impossible de consulter le suivi de cette commande.', {
      cause: error,
    });
  }
}

export async function updateOrderStage(
  trackingCode: string,
  newStage: OrderStatus,
  customNote?: string
) {
  try {
    return await db.transaction(async (tx) => {
      const [existingOrder] = await tx
        .select()
        .from(orders)
        .where(eq(orders.trackingCode, trackingCode.trim().toUpperCase()))
        .limit(1);

      if (!existingOrder) {
        return null;
      }

      const [updatedOrder] = await tx
        .update(orders)
        .set({
          status: newStage,
          updatedAt: new Date(),
        })
        .where(eq(orders.id, existingOrder.id))
        .returning();

      const stageMeta = STAGE_LABELS[newStage];
      const [newEvent] = await tx
        .insert(orderEvents)
        .values({
          orderId: existingOrder.id,
          stage: newStage,
          title: stageMeta.title,
          description: customNote?.trim() || stageMeta.description,
        })
        .returning();

      const [newNotif] = await tx
        .insert(notifications)
        .values({
          userUid: existingOrder.userUid,
          title: `Mise à jour ${existingOrder.trackingCode}`,
          body: `${stageMeta.title} — ${customNote?.trim() || stageMeta.description}`,
          category: 'order',
          trackingCode: existingOrder.trackingCode,
          isRead: false,
        })
        .returning();

      return {
        order: updatedOrder,
        event: newEvent,
        notification: newNotif,
      };
    });
  } catch (error) {
    console.error('Database updateOrderStage failed:', error);
    throw new Error('Impossible de mettre à jour le statut.', {
      cause: error,
    });
  }
}

export async function getChatMessages(roomUid: string) {
  try {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.roomUid, roomUid))
      .orderBy(chatMessages.createdAt)
      .limit(100);
  } catch (error) {
    console.error('Database getChatMessages failed:', error);
    throw new Error('Impossible de charger la conversation.', { cause: error });
  }
}

export async function getAllChatRoomsSummary() {
  try {
    return await db
      .select()
      .from(chatMessages)
      .orderBy(desc(chatMessages.createdAt))
      .limit(150);
  } catch (error) {
    console.error('Database getAllChatRoomsSummary failed:', error);
    throw new Error('Impossible de charger les fils de discussion.', {
      cause: error,
    });
  }
}

export async function saveChatMessage(input: {
  roomUid: string;
  senderUid: string;
  senderName: string;
  senderRole: 'client' | 'studio';
  orderTrackingCode?: string;
  message: string;
}) {
  try {
    const [saved] = await db
      .insert(chatMessages)
      .values({
        roomUid: input.roomUid,
        senderUid: input.senderUid,
        senderName: input.senderName,
        senderRole: input.senderRole,
        orderTrackingCode: input.orderTrackingCode || null,
        message: input.message,
      })
      .returning();

    if (input.senderRole === 'studio' && input.roomUid !== input.senderUid) {
      await db.insert(notifications).values({
        userUid: input.roomUid,
        title: 'Nouveau message de NTACE',
        body: input.message.slice(0, 120),
        category: 'support',
        trackingCode: input.orderTrackingCode || null,
        isRead: false,
      });
    }

    return saved;
  } catch (error) {
    console.error('Database saveChatMessage failed:', error);
    throw new Error("Impossible d'envoyer le message.", { cause: error });
  }
}

export async function getNotificationsForUser(userUid: string) {
  try {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userUid, userUid))
      .orderBy(desc(notifications.createdAt))
      .limit(40);
  } catch (error) {
    console.error('Database getNotificationsForUser failed:', error);
    throw new Error('Impossible de charger les notifications.', {
      cause: error,
    });
  }
}

export async function markNotificationRead(notifId: number, userUid: string) {
  try {
    const [updated] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(
        and(eq(notifications.id, notifId), eq(notifications.userUid, userUid))
      )
      .returning();
    return updated || null;
  } catch (error) {
    console.error('Database markNotificationRead failed:', error);
    throw new Error('Impossible de marquer la notification comme lue.', {
      cause: error,
    });
  }
}
