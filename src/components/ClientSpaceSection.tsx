import {
  Bell,
  Check,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Heart,
  LogOut,
  MessageCircle,
  Palette,
  Send,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { findCatalogItemById } from '../data/catalog';
import { markFirestoreNotificationRead } from '../lib/firebase';
import {
  createAndSyncOrdersSheet,
  createDesignBriefForm,
  fetchFormResponses,
  FormResponseSummary,
} from '../lib/workspace';
import { BantuArtworkPreview } from './BantuMotifs';
import { WHATSAPP_BUSINESS_NUMBER } from './WhatsAppWidget';

interface ClientOrder {
  id: number;
  trackingCode: string;
  userUid: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: string;
  paymentReference: string;
  status: 'received' | 'sketching' | 'designing' | 'review' | 'delivered';
  totalAmountXaf: number;
  estimatedDelivery: string;
  createdAt: string;
  items: Array<{
    id: number;
    productTitle: string;
    unitPriceXaf: number;
    quantity: number;
  }>;
}

interface ChatMsg {
  id: number;
  roomUid: string;
  senderUid: string;
  senderName: string;
  senderRole: 'client' | 'studio';
  orderTrackingCode: string | null;
  message: string;
  createdAt: string;
}

interface NotifItem {
  id: number;
  userUid: string;
  title: string;
  body: string;
  category: string;
  trackingCode: string | null;
  isRead: boolean;
  createdAt: string;
}

interface ChatRoomSummary {
  roomUid: string;
  lastMessage: string;
  senderName: string;
  updatedAt: string;
}

type WorkspaceConfirmAction =
  | { type: 'create_form' }
  | { type: 'create_sheet' }
  | null;

export const ClientSpaceSection: React.FC<{
  onSelectOrderToTrack: (trackingCode: string) => void;
  refreshSignal: number;
  initialTab?: 'orders' | 'favorites' | 'chat' | 'notifications' | 'workspace';
  favoriteIds?: string[];
  onToggleFavorite?: (itemId: string) => void;
  onOpenItemInStudio?: (itemId: string) => void;
}> = ({
  onSelectOrderToTrack,
  refreshSignal,
  initialTab,
  favoriteIds = [],
  onToggleFavorite,
  onOpenItemInStudio,
}) => {
  const {
    user,
    profile,
    isAdmin,
    workspaceToken,
    wsConnected,
    signIn,
    signOut,
    getIdToken,
    refreshProfile,
    registerLiveHandlers,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<
    'orders' | 'favorites' | 'chat' | 'notifications' | 'workspace'
  >(initialTab || 'orders');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const [orders, setOrders] = useState<ClientOrder[]>([]);
  const [notifications, setNotifications] = useState<NotifItem[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([]);
  const [chatRooms, setChatRooms] = useState<ChatRoomSummary[]>([]);
  const [activeRoomUid, setActiveRoomUid] = useState<string>('');
  const [chatInput, setChatInput] = useState('');
  const [chatOrderCode, setChatOrderCode] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // Notification preferences
  const [phoneInput, setPhoneInput] = useState('');
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsMsg, setPrefsMsg] = useState<string | null>(null);

  // Google Forms & Sheets state
  const [confirmModal, setConfirmModal] =
    useState<WorkspaceConfirmAction>(null);
  const [workspaceBusy, setWorkspaceBusy] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [createdForm, setCreatedForm] = useState<{
    formId: string;
    responderUri: string;
    title: string;
  } | null>(null);
  const [formIdLookup, setFormIdLookup] = useState('');
  const [formResponses, setFormResponses] = useState<FormResponseSummary[]>([]);
  const [createdSheet, setCreatedSheet] = useState<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    title: string;
  } | null>(null);

  const loadClientData = useCallback(async () => {
    if (!user) return;
    const token = await getIdToken();
    if (!token) return;

    const targetRoom = activeRoomUid || user.uid;
    const headers = { Authorization: `Bearer ${token}` };

    const [ordersRes, notifsRes, chatRes] = await Promise.all([
      fetch('/api/orders', { headers }),
      fetch('/api/notifications', { headers }),
      fetch(`/api/chat?roomUid=${encodeURIComponent(targetRoom)}`, { headers }),
    ]);

    if (ordersRes.ok) {
      const data = await ordersRes.json();
      setOrders(data.orders || []);
    }
    if (notifsRes.ok) {
      const data = await notifsRes.json();
      setNotifications(data.notifications || []);
    }
    if (chatRes.ok) {
      const data = await chatRes.json();
      setChatMessages(data.messages || []);
    }

    if (isAdmin) {
      const roomsRes = await fetch('/api/chat/rooms', { headers });
      if (roomsRes.ok) {
        const data = await roomsRes.json();
        setChatRooms(data.rooms || []);
      }
    }
  }, [activeRoomUid, getIdToken, isAdmin, user]);

  useEffect(() => {
    if (user && !activeRoomUid) {
      setActiveRoomUid(user.uid);
    }
  }, [activeRoomUid, user]);

  useEffect(() => {
    if (profile) {
      setPhoneInput(profile.phone || '');
      setSmsEnabled(profile.notificationSms);
      setEmailEnabled(profile.notificationEmail);
    }
  }, [profile]);

  useEffect(() => {
    void loadClientData();
  }, [loadClientData, refreshSignal]);

  useEffect(() => {
    return registerLiveHandlers({
      onOrderUpdated: (payload) => {
        setOrders((prev) =>
          prev.map((o) =>
            o.trackingCode === payload.trackingCode
              ? { ...o, status: payload.status }
              : o
          )
        );
      },
      onChatMessage: (payload) => {
        const msg: ChatMsg | undefined = payload.message;
        if (!msg) return;
        setChatMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          if (activeRoomUid && msg.roomUid !== activeRoomUid) return prev;
          return [...prev, msg];
        });
      },
      onNotificationNew: (payload) => {
        const notif: NotifItem | undefined = payload.notification;
        if (!notif) return;
        setNotifications((prev) => {
          if (prev.some((n) => n.id === notif.id)) return prev;
          return [notif, ...prev];
        });
      },
    });
  }, [activeRoomUid, registerLiveHandlers]);

  const handleUpdateOrderStage = async (
    trackingCode: string,
    status: ClientOrder['status']
  ) => {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch(
      `/api/orders/${encodeURIComponent(trackingCode)}/status`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      }
    );
    if (res.ok) {
      await loadClientData();
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !user) return;
    const token = await getIdToken();
    if (!token) return;
    setSendingChat(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: chatInput.trim(),
          roomUid: activeRoomUid || user.uid,
          orderTrackingCode: chatOrderCode.trim() || undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setChatMessages((prev) =>
          prev.some((m) => m.id === data.message.id)
            ? prev
            : [...prev, data.message]
        );
        setChatInput('');
      }
    } finally {
      setSendingChat(false);
    }
  };

  const handleMarkNotifRead = async (id: number) => {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch(`/api/notifications/${id}/read`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      await markFirestoreNotificationRead(`notif_${id}`);
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getIdToken();
    if (!token) return;
    setSavingPrefs(true);
    setPrefsMsg(null);
    try {
      const res = await fetch('/api/users/preferences', {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: phoneInput.trim(),
          notificationSms: smsEnabled,
          notificationEmail: emailEnabled,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPrefsMsg(data.error || 'Impossible de sauvegarder.');
      } else {
        setPrefsMsg('Préférences enregistrées.');
        await refreshProfile();
      }
    } finally {
      setSavingPrefs(false);
    }
  };

  const executeConfirmedWorkspaceAction = async () => {
    if (!confirmModal) return;
    setWorkspaceError(null);

    let accessToken = workspaceToken;
    if (!accessToken) {
      setConfirmModal(null);
      setWorkspaceError(
        'Votre session Google Workspace doit être reconnectée pour autoriser l’accès.'
      );
      return;
    }

    setWorkspaceBusy(true);
    try {
      if (confirmModal.type === 'create_form') {
        const form = await createDesignBriefForm(accessToken);
        setCreatedForm(form);
        setFormIdLookup(form.formId);
      } else if (confirmModal.type === 'create_sheet') {
        const sheet = await createAndSyncOrdersSheet(accessToken, orders);
        setCreatedSheet(sheet);
      }
      setConfirmModal(null);
    } catch (err: unknown) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Erreur Google Workspace.'
      );
      setConfirmModal(null);
    } finally {
      setWorkspaceBusy(false);
    }
  };

  const handleReadFormResponses = async () => {
    if (!formIdLookup.trim() || !workspaceToken) {
      setWorkspaceError(
        'Saisissez un ID de formulaire Google Forms et vérifiez votre connexion Google.'
      );
      return;
    }
    setWorkspaceBusy(true);
    setWorkspaceError(null);
    try {
      const responses = await fetchFormResponses(workspaceToken, formIdLookup);
      setFormResponses(responses);
    } catch (err: unknown) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Lecture des réponses impossible.'
      );
    } finally {
      setWorkspaceBusy(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const whatsappDirectUrl = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(
    chatInput.trim()
      ? `Bonjour NTACE (${user?.displayName || 'Client'}) : ${chatInput.trim()}`
      : `Bonjour NTACE, je vous contacte depuis mon Espace Client (${user?.email || ''}).`
  )}`;

  return (
    <section id="espace-client" className="py-16 md:py-24 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#16120E]/12">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C68B2C] font-medium">
            03. Espace Client & Support en Direct
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-semibold text-[#16120E] [text-wrap:balance]">
            Votre studio privé, messagerie directe et alertes personnalisées
          </h2>
          <p className="text-base text-[#16120E]/70 leading-relaxed">
            Connectez-vous pour gérer vos commandes, dialoguer en direct avec
            notre équipe ou basculer instantanément sur notre WhatsApp Business
            (+237 653 660 293).
          </p>
        </div>

        {user && (
          <div className="flex items-center gap-4 bg-white border border-[#16120E]/12 rounded-xl px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#16120E] truncate">
                {user.displayName || user.email}
              </p>
              <p className="text-xs text-[#16120E]/60 truncate">
                {isAdmin ? 'Propriétaire Studio NTACE' : user.email}
              </p>
            </div>
            <button
              onClick={() => void signOut()}
              className="px-3 py-1.5 rounded-lg border border-[#16120E]/15 text-xs font-medium text-[#16120E] hover:bg-[#F2ECE0] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Déconnexion
            </button>
          </div>
        )}
      </div>

      {!user ? (
        <div className="mt-10 bg-white border border-[#16120E]/12 rounded-2xl p-8 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-[#133126]">
              <Shield className="w-4 h-4" />
              <span>Protection des données · Authentification Google & Firebase</span>
            </div>
            <h3 className="font-display text-3xl font-semibold">
              Accédez à votre Espace Client sécurisé
            </h3>
            <p className="text-sm text-[#16120E]/70 leading-relaxed max-w-xl">
              Retrouvez l’historique de vos créations, discutez en temps réel
              avec NTACE, recevez vos notifications personnalisées et
              synchronisez vos briefs via Google Forms et Google Sheets.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => void signIn()}
                className="gsi-material-button"
              >
                <div className="gsi-material-button-state" />
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{ display: 'block' }}
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                      <path fill="none" d="M0 0h48v48H0z" />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">
                    Sign in with Google
                  </span>
                </div>
              </button>

              <a
                href={`https://wa.me/${WHATSAPP_BUSINESS_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg border border-[#133126]/30 text-[#133126] text-sm font-semibold hover:bg-[#133126]/5 flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Direct (+237 653 660 293)
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FAF7F0] border border-[#16120E]/10 rounded-xl p-6 space-y-3 text-sm">
            <p className="font-semibold text-[#16120E]">
              Inclus dans votre Espace Client :
            </p>
            <ul className="space-y-2 text-[#16120E]/75 text-xs leading-relaxed">
              <li>• Suivi en direct de toutes vos commandes Orange & MTN MoMo</li>
              <li>• Messagerie instantanée avec l’atelier + relais WhatsApp Business</li>
              <li>• Notifications personnalisées par étape créative</li>
              <li>• Synchronisation Google Forms & Google Sheets</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {/* Sub-Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#F2ECE0] rounded-xl w-fit">
            {[
              { id: 'orders', label: `Mes Commandes (${orders.length})` },
              { id: 'favorites', label: `Mes Favoris (${favoriteIds.length})` },
              {
                id: 'chat',
                label: wsConnected
                  ? 'Chat Direct (Temps réel)'
                  : 'Chat Direct',
              },
              {
                id: 'notifications',
                label: `Notifications (${unreadCount})`,
              },
              { id: 'workspace', label: 'Google Forms & Sheets' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#16120E] text-[#FAF7F0]'
                      : 'text-[#16120E]/75 hover:text-[#16120E]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="bg-white border border-[#16120E]/12 rounded-2xl p-10 text-center space-y-2">
                  <p className="font-display text-2xl font-semibold">
                    Aucune commande enregistrée pour le moment
                  </p>
                  <p className="text-sm text-[#16120E]/65">
                    Ajoutez une création depuis notre portfolio pour lancer une
                    commande sécurisée via Orange Money ou MTN MoMo.
                  </p>
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white border border-[#16120E]/12 rounded-2xl p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono text-[#C68B2C]">
                          <span>{order.trackingCode}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.paymentReference}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.status.toUpperCase()}</span>
                        </div>
                        <h4 className="font-display text-2xl font-semibold mt-1">
                          {order.customerName} —{' '}
                          <span className="font-mono text-lg tabular-nums">
                            {order.totalAmountXaf.toLocaleString('fr-FR')} FCFA
                          </span>
                        </h4>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => onSelectOrderToTrack(order.trackingCode)}
                          className="px-3.5 py-2 rounded-lg border border-[#16120E]/20 text-xs font-semibold hover:bg-[#F2ECE0] cursor-pointer"
                        >
                          Voir suivi détaillé
                        </button>
                        {order.status === 'review' && !isAdmin && (
                          <button
                            onClick={() =>
                              void handleUpdateOrderStage(
                                order.trackingCode,
                                'delivered'
                              )
                            }
                            className="px-3.5 py-2 rounded-lg bg-[#133126] text-white text-xs font-semibold hover:bg-[#1a4334] cursor-pointer"
                          >
                            Valider la livraison HD
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="text-xs text-[#16120E]/70 flex flex-wrap gap-x-4 gap-y-1">
                      {order.items.map((item) => (
                        <span key={item.id}>
                          {item.quantity}× {item.productTitle}
                        </span>
                      ))}
                    </div>

                    {isAdmin && (
                      <div className="pt-3 border-t border-[#16120E]/10 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#16120E]/65 mr-2">
                          Avancement Atelier :
                        </span>
                        {(
                          [
                            ['received', 'Reçue'],
                            ['sketching', 'Esquisse'],
                            ['designing', 'Design'],
                            ['review', 'Révision'],
                            ['delivered', 'Livrée'],
                          ] as const
                        ).map(([stageKey, label]) => (
                          <button
                            key={stageKey}
                            onClick={() =>
                              void handleUpdateOrderStage(
                                order.trackingCode,
                                stageKey
                              )
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                              order.status === stageKey
                                ? 'bg-[#C68B2C] text-white'
                                : 'bg-[#F2ECE0] text-[#16120E] hover:bg-[#E5DCC9]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 1B: FAVORITES */}
          {activeTab === 'favorites' && (
            <div>
              {favoriteIds.length === 0 ? (
                <div className="bg-white border border-[#16120E]/12 rounded-2xl p-10 text-center space-y-2">
                  <p className="font-display text-2xl font-semibold">
                    Aucun modèle enregistré en favori
                  </p>
                  <p className="text-sm text-[#16120E]/65">
                    Cliquez sur le cœur sur n’importe quelle création dans nos
                    galeries pour la retrouver ici.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favoriteIds
                    .map((id) => findCatalogItemById(id))
                    .filter((item): item is NonNullable<typeof item> =>
                      Boolean(item)
                    )
                    .map((item) => (
                      <div
                        key={item.id}
                        className="bg-white border border-[#16120E]/12 rounded-2xl overflow-hidden flex flex-col"
                      >
                        <div className="aspect-[4/3] w-full relative">
                          <BantuArtworkPreview item={item} compact />
                          {onToggleFavorite && (
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(item.id)}
                              aria-label="Retirer des favoris"
                              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#B84A27] text-white flex items-center justify-center cursor-pointer"
                            >
                              <Heart className="w-4 h-4 fill-current" />
                            </button>
                          )}
                        </div>
                        <div className="p-4 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-mono text-[#C68B2C]">
                              {item.code}
                            </p>
                            <p className="font-display text-lg font-semibold truncate">
                              {item.title}
                            </p>
                          </div>
                          {onOpenItemInStudio && (
                            <button
                              onClick={() => onOpenItemInStudio(item.id)}
                              className="px-3 py-1.5 rounded-lg bg-[#16120E] text-[#FAF7F0] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                            >
                              <Palette className="w-3.5 h-3.5" />
                              Atelier
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: LIVE CHAT & WHATSAPP */}
          {activeTab === 'chat' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {isAdmin && (
                <div className="lg:col-span-4 bg-white border border-[#16120E]/12 rounded-2xl p-4 space-y-2">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#C68B2C]">
                    Conversations Clients
                  </p>
                  {chatRooms.length === 0 ? (
                    <p className="text-xs text-[#16120E]/60 py-4">
                      Aucun fil client actif.
                    </p>
                  ) : (
                    chatRooms.map((room) => (
                      <button
                        key={room.roomUid}
                        onClick={() => setActiveRoomUid(room.roomUid)}
                        className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                          activeRoomUid === room.roomUid
                            ? 'bg-[#16120E] text-[#FAF7F0] border-[#16120E]'
                            : 'bg-[#FAF7F0] border-[#16120E]/10 hover:border-[#C68B2C]'
                        }`}
                      >
                        <p className="text-xs font-semibold truncate">
                          {room.senderName}
                        </p>
                        <p className="text-[11px] opacity-70 truncate mt-0.5">
                          {room.lastMessage}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              )}

              <div
                className={`${
                  isAdmin ? 'lg:col-span-8' : 'lg:col-span-12'
                } bg-white border border-[#16120E]/12 rounded-2xl flex flex-col overflow-hidden`}
              >
                <div className="p-5 border-b border-[#16120E]/10 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display text-2xl font-semibold">
                      Support Direct NTACE
                    </h4>
                    <p className="text-xs text-[#16120E]/60">
                      Messagerie temps réel sécurisée · Réponse rapide de
                      l’atelier
                    </p>
                  </div>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg bg-[#133126] text-white text-xs font-semibold hover:bg-[#1b4636] flex items-center gap-2 whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Continuer sur WhatsApp (653 660 293)
                  </a>
                </div>

                <div className="p-5 h-80 overflow-y-auto space-y-3 bg-[#FAF7F0]/55">
                  {chatMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-[#16120E]/60">
                      <p className="text-sm font-medium">
                        Démarrez la discussion avec notre studio
                      </p>
                      <p className="text-xs max-w-md">
                        Posez vos questions sur un logo, une carte d’invitation
                        ou une commande Orange Money / MTN MoMo.
                      </p>
                    </div>
                  ) : (
                    chatMessages.map((msg) => {
                      const isMine = msg.senderUid === user.uid;
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            isMine ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-md rounded-2xl px-4 py-2.5 text-sm ${
                              isMine
                                ? 'bg-[#16120E] text-[#FAF7F0]'
                                : 'bg-white border border-[#16120E]/12 text-[#16120E]'
                            }`}
                          >
                            <div className="flex items-center gap-2 text-[10px] opacity-70 mb-1">
                              <span>{msg.senderName}</span>
                              {msg.orderTrackingCode && (
                                <>
                                  <span>·</span>
                                  <span className="font-mono">
                                    {msg.orderTrackingCode}
                                  </span>
                                </>
                              )}
                            </div>
                            <p className="leading-relaxed">{msg.message}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={handleSendChat}
                  className="p-4 border-t border-[#16120E]/10 bg-white flex flex-col sm:flex-row gap-2.5"
                >
                  <input
                    type="text"
                    value={chatOrderCode}
                    onChange={(e) => setChatOrderCode(e.target.value)}
                    placeholder="Réf. commande (optionnel)"
                    className="sm:w-44 px-3 py-2.5 rounded-lg border border-[#16120E]/15 text-xs font-mono focus:outline-none focus:border-[#C68B2C]"
                  />
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Écrivez votre message au studio NTACE..."
                    className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#16120E]/15 text-sm focus:outline-none focus:border-[#C68B2C]"
                  />
                  <button
                    type="submit"
                    disabled={sendingChat || !chatInput.trim()}
                    className="px-5 py-2.5 rounded-lg bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Envoyer
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 3: PERSONALIZED NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-3">
                {notifications.length === 0 ? (
                  <div className="bg-white border border-[#16120E]/12 rounded-2xl p-8 text-center text-sm text-[#16120E]/65">
                    Aucune notification pour le moment. Vous serez alerté ici à
                    chaque étape de vos créations.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-5 rounded-2xl border flex items-start justify-between gap-4 ${
                        notif.isRead
                          ? 'bg-white border-[#16120E]/10 opacity-75'
                          : 'bg-white border-[#C68B2C]/50'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-mono text-[#C68B2C]">
                          <Bell className="w-3.5 h-3.5" />
                          <span>{notif.category.toUpperCase()}</span>
                          {notif.trackingCode && (
                            <>
                              <span>·</span>
                              <span>{notif.trackingCode}</span>
                            </>
                          )}
                        </div>
                        <h4 className="font-semibold text-sm text-[#16120E]">
                          {notif.title}
                        </h4>
                        <p className="text-xs text-[#16120E]/70 leading-relaxed">
                          {notif.body}
                        </p>
                      </div>

                      {!notif.isRead && (
                        <button
                          onClick={() => void handleMarkNotifRead(notif.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#F2ECE0] text-xs font-semibold text-[#16120E] hover:bg-[#E5DCC9] flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Marquer lu
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleSavePreferences}
                className="lg:col-span-4 bg-white border border-[#16120E]/12 rounded-2xl p-6 space-y-4 h-fit"
              >
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#C68B2C]" />
                  <h4 className="font-display text-2xl font-semibold">
                    Préférences d’alerte
                  </h4>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#16120E]/75 mb-1">
                    Numéro WhatsApp / SMS (+237)
                  </label>
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="Ex: 653660293"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#16120E]/18 text-sm font-mono focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
                <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={smsEnabled}
                    onChange={(e) => setSmsEnabled(e.target.checked)}
                    className="rounded accent-[#C68B2C]"
                  />
                  Recevoir les alertes SMS / WhatsApp de suivi
                </label>
                <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailEnabled}
                    onChange={(e) => setEmailEnabled(e.target.checked)}
                    className="rounded accent-[#C68B2C]"
                  />
                  Recevoir les notifications par e-mail
                </label>
                {prefsMsg && (
                  <p className="text-xs text-[#133126] font-medium">
                    {prefsMsg}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={savingPrefs}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] transition-colors cursor-pointer"
                >
                  {savingPrefs ? 'Enregistrement...' : 'Sauvegarder'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: GOOGLE FORMS & GOOGLE SHEETS */}
          {activeTab === 'workspace' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Google Forms Card */}
              <div className="bg-white border border-[#16120E]/12 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-5 h-5 text-[#C68B2C]" />
                  <h4 className="font-display text-2xl font-semibold">
                    Google Forms — Brief Créatif
                  </h4>
                </div>
                <p className="text-xs text-[#16120E]/70 leading-relaxed">
                  Créez un formulaire Google Forms dédié pour recueillir les
                  briefs créatifs de vos clients et consultez les réponses en
                  direct.
                </p>

                <button
                  onClick={() => setConfirmModal({ type: 'create_form' })}
                  disabled={workspaceBusy}
                  className="px-4 py-2.5 rounded-lg bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] transition-colors cursor-pointer"
                >
                  Créer le formulaire Google Forms
                </button>

                {createdForm && (
                  <div className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#16120E]/10 space-y-1.5 text-xs">
                    <p className="font-semibold">{createdForm.title}</p>
                    <p className="font-mono text-[11px] text-[#16120E]/65">
                      ID : {createdForm.formId}
                    </p>
                    <a
                      href={createdForm.responderUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#C68B2C] font-semibold hover:underline"
                    >
                      Ouvrir le formulaire <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                <div className="pt-3 border-t border-[#16120E]/10 space-y-2.5">
                  <label className="block text-xs font-semibold text-[#16120E]/75">
                    Lire les réponses d’un formulaire (Form ID)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formIdLookup}
                      onChange={(e) => setFormIdLookup(e.target.value)}
                      placeholder="ID du Google Form"
                      className="flex-1 px-3 py-2 rounded-lg border border-[#16120E]/18 text-xs font-mono"
                    />
                    <button
                      onClick={() => void handleReadFormResponses()}
                      disabled={workspaceBusy}
                      className="px-3.5 py-2 rounded-lg bg-[#F2ECE0] text-xs font-semibold hover:bg-[#E5DCC9] cursor-pointer"
                    >
                      Charger
                    </button>
                  </div>
                  {formResponses.length > 0 && (
                    <div className="space-y-2 pt-2 max-h-44 overflow-y-auto">
                      {formResponses.map((r) => (
                        <div
                          key={r.responseId}
                          className="p-2.5 rounded-lg bg-[#FAF7F0] text-xs space-y-1"
                        >
                          <p className="font-mono text-[10px] text-[#16120E]/55">
                            {new Date(r.createTime).toLocaleString('fr-FR')}
                          </p>
                          {r.answers.map((a) => (
                            <p key={a.questionId} className="truncate">
                              • {a.value}
                            </p>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Google Sheets Card */}
              <div className="bg-white border border-[#16120E]/12 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-5 h-5 text-[#133126]" />
                  <h4 className="font-display text-2xl font-semibold">
                    Google Sheets — Registre Commandes
                  </h4>
                </div>
                <p className="text-xs text-[#16120E]/70 leading-relaxed">
                  Exportez et synchronisez vos {orders.length} commande(s)
                  actives (codes de suivi, références Orange Money / MTN MoMo,
                  statuts et montants FCFA) vers une feuille Google Sheets.
                </p>

                <button
                  onClick={() => setConfirmModal({ type: 'create_sheet' })}
                  disabled={workspaceBusy}
                  className="px-4 py-2.5 rounded-lg bg-[#133126] text-white text-xs font-semibold hover:bg-[#1a4334] transition-colors cursor-pointer"
                >
                  Exporter vers Google Sheets
                </button>

                {createdSheet && (
                  <div className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#16120E]/10 space-y-1.5 text-xs">
                    <p className="font-semibold">{createdSheet.title}</p>
                    <a
                      href={createdSheet.spreadsheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#133126] font-semibold hover:underline"
                    >
                      Ouvrir la feuille Google Sheets{' '}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                {workspaceError && (
                  <div className="p-3 rounded-lg bg-[#B84A27]/10 border border-[#B84A27]/30 text-xs text-[#8C3316]">
                    {workspaceError}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Explicit User Confirmation Modal for Google Workspace Mutations */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-[#16120E]/65 flex items-center justify-center p-4">
          <div className="bg-white border border-[#16120E]/15 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h4 className="font-display text-2xl font-semibold text-[#16120E]">
              Confirmer l’action Google Workspace
            </h4>
            <p className="text-sm text-[#16120E]/75 leading-relaxed">
              {confirmModal.type === 'create_form'
                ? 'Voulez-vous créer un nouveau formulaire « NTACE — Brief Créatif Client » dans votre compte Google Forms ?'
                : `Voulez-vous créer une nouvelle feuille Google Sheets et y exporter ${orders.length} commande(s) NTACE ?`}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg border border-[#16120E]/20 text-xs font-semibold cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={() => void executeConfirmedWorkspaceAction()}
                disabled={workspaceBusy}
                className="px-4 py-2 rounded-lg bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] cursor-pointer"
              >
                {workspaceBusy ? 'Exécution...' : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
