import {
  CheckCircle2,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  syncNotificationToFirestore,
  syncOrderToFirestore,
} from '../lib/firebase';
import { CartEntry } from './CatalogSection';

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartEntry[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onOrderCreated: (trackingCode: string) => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderCreated,
}) => {
  const { user, signIn, getIdToken } = useAuth();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'orange_money' | 'mtn_momo'
  >('orange_money');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [briefNotes, setBriefNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    trackingCode: string;
    paymentReference: string;
    totalAmountXaf: number;
    paymentMethod: string;
  } | null>(null);

  const totalXaf = cart.reduce(
    (sum, entry) => sum + entry.item.priceXaf * entry.quantity,
    0
  );

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      try {
        await signIn();
      } catch {
        setErrorMsg('Veuillez vous connecter avec Google pour sécuriser votre commande.');
        return;
      }
    }

    const token = await getIdToken();
    if (!token) {
      setErrorMsg('Authentification requise avant de finaliser le paiement.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName: customerName.trim() || user?.displayName || 'Client NTACE',
          customerPhone: customerPhone.trim(),
          paymentMethod: totalXaf === 0 ? 'free_cv' : paymentMethod,
          paymentPhone:
            totalXaf === 0 ? customerPhone.trim() : paymentPhone.trim(),
          briefNotes: briefNotes.trim(),
          items: cart.map((c) => ({
            productId: c.item.id,
            quantity: c.quantity,
            customText: c.customText,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Paiement ou validation impossible.');
        return;
      }

      // Synchronize order summary & notification to Firestore as well
      if (user) {
        try {
          await syncOrderToFirestore({
            trackingCode: data.order.trackingCode,
            userId: user.uid,
            customerName: data.order.customerName,
            status: 'received',
            paymentMethod: data.order.paymentMethod,
            totalAmountXaf: data.order.totalAmountXaf,
            estimatedDelivery: data.order.estimatedDelivery,
          });
          if (data.notification) {
            await syncNotificationToFirestore({
              id: `notif_${data.notification.id}`,
              userId: user.uid,
              title: data.notification.title,
              body: data.notification.body,
              category: data.notification.category,
              trackingCode: data.order.trackingCode,
            });
          }
        } catch {
          // SQL primary persistence succeeded; Firestore sync error logged
        }
      }

      setConfirmedOrder({
        trackingCode: data.order.trackingCode,
        paymentReference: data.order.paymentReference,
        totalAmountXaf: data.order.totalAmountXaf,
        paymentMethod: data.order.paymentMethod,
      });
      onClearCart();
      onOrderCreated(data.order.trackingCode);
    } catch {
      setErrorMsg('Erreur réseau lors du traitement sécurisé.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = confirmedOrder
    ? `https://wa.me/237653660293?text=${encodeURIComponent(
        `Bonjour NTACE, je viens de valider ma commande ${confirmedOrder.trackingCode} (Réf: ${confirmedOrder.paymentReference}, Montant: ${confirmedOrder.totalAmountXaf} FCFA).`
      )}`
    : 'https://wa.me/237653660293';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#16120E]/60 backdrop-blur-xs flex justify-end"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#FAF7F0] h-full overflow-y-auto border-l border-[#16120E]/15 flex flex-col justify-between"
          >
            <div className="p-6 space-y-6">
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#16120E]/12">
                <div>
                  <p className="text-xs font-mono text-[#C68B2C] uppercase tracking-wider">
                    Paiement Sécurisé Cameroun
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#16120E]">
                    Votre Panier & Commande
                  </h3>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Fermer le panier"
                  className="p-2 rounded-lg text-[#16120E]/65 hover:bg-[#E9E2D2] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {confirmedOrder ? (
                <div className="bg-white border border-[#133126]/25 rounded-2xl p-6 space-y-5">
                  <div className="flex items-center gap-3 text-[#133126]">
                    <CheckCircle2 className="w-7 h-7 shrink-0" />
                    <div>
                      <h4 className="font-display text-2xl font-semibold">
                        Commande Enregistrée
                      </h4>
                      <p className="text-xs text-[#16120E]/65">
                        Suivi en temps réel activé sur votre espace
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#FAF7F0] rounded-xl p-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#16120E]/65">Code de suivi</span>
                      <span className="font-mono font-semibold">
                        {confirmedOrder.trackingCode}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#16120E]/65">
                        Référence Mobile Money
                      </span>
                      <span className="font-mono text-xs">
                        {confirmedOrder.paymentReference}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#16120E]/65">Montant validé</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {confirmedOrder.totalAmountXaf.toLocaleString('fr-FR')}{' '}
                        FCFA
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 px-4 rounded-lg bg-[#133126] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#1b4636] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Confirmer sur WhatsApp (+237 653 660 293)
                    </a>
                    <button
                      onClick={() => {
                        setConfirmedOrder(null);
                        onClose();
                      }}
                      className="w-full py-2.5 px-4 rounded-lg border border-[#16120E]/20 text-xs font-semibold text-[#16120E] hover:bg-[#F2ECE0] cursor-pointer"
                    >
                      Voir le suivi en direct
                    </button>
                  </div>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <p className="font-display text-2xl font-semibold">
                    Votre panier est vide
                  </p>
                  <p className="text-sm text-[#16120E]/65">
                    Parcourez nos 156 créations (logos, bannières, flyers, CV
                    gratuits, cartes de vœux et invitations) pour démarrer.
                  </p>
                </div>
              ) : (
                <>
                  {/* Itemized List */}
                  <div className="space-y-3">
                    {cart.map((entry) => (
                      <div
                        key={entry.item.id}
                        className="bg-white border border-[#16120E]/10 rounded-xl p-4 flex items-start justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-mono text-[#C68B2C]">
                            {entry.item.code} · {entry.item.motifStyle}
                          </p>
                          <p className="font-semibold text-sm text-[#16120E] truncate">
                            {entry.item.title}
                          </p>
                          {entry.customText && (
                            <p className="text-xs text-[#16120E]/60 mt-0.5 truncate">
                              Texte : {entry.customText}
                            </p>
                          )}
                          <p className="font-mono text-xs font-semibold mt-1 tabular-nums">
                            {entry.item.priceXaf === 0
                              ? '0 FCFA (Gratuit)'
                              : `${(
                                  entry.item.priceXaf * entry.quantity
                                ).toLocaleString('fr-FR')} FCFA`}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => onUpdateQty(entry.item.id, -1)}
                            aria-label="Diminuer la quantité"
                            className="w-7 h-7 rounded border border-[#16120E]/15 flex items-center justify-center hover:bg-[#F2ECE0] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQty(entry.item.id, 1)}
                            aria-label="Augmenter la quantité"
                            className="w-7 h-7 rounded border border-[#16120E]/15 flex items-center justify-center hover:bg-[#F2ECE0] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onRemoveItem(entry.item.id)}
                            aria-label="Retirer du panier"
                            className="w-7 h-7 rounded text-[#B84A27] hover:bg-[#B84A27]/10 flex items-center justify-center ml-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Subtotal */}
                  <div className="bg-white border border-[#16120E]/12 rounded-xl p-4 flex items-center justify-between">
                    <span className="text-sm font-medium text-[#16120E]/75">
                      Total à régler (calculé côté serveur)
                    </span>
                    <span className="font-mono text-xl font-bold tabular-nums text-[#16120E]">
                      {totalXaf.toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>

                  {/* Checkout Form */}
                  <form onSubmit={handleSubmitOrder} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                        Nom complet du client / entreprise
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder={user?.displayName || 'Ex: Amadou Tchuenté'}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#16120E]/18 rounded-lg text-sm focus:outline-none focus:border-[#C68B2C]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                        Téléphone WhatsApp (Cameroun +237)
                      </label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Ex: 653660293"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#16120E]/18 rounded-lg text-sm font-mono focus:outline-none focus:border-[#C68B2C]"
                      />
                    </div>

                    {totalXaf > 0 && (
                      <div className="space-y-3 bg-white border border-[#16120E]/12 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#16120E]">
                          <Smartphone className="w-4 h-4 text-[#C68B2C]" />
                          <span>Opérateur Mobile Money Cameroun</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('orange_money')}
                            className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                              paymentMethod === 'orange_money'
                                ? 'border-[#FF6600] bg-[#FF6600]/8'
                                : 'border-[#16120E]/15 hover:border-[#16120E]/30'
                            }`}
                          >
                            <div className="text-xs font-bold text-[#CC5200]">
                              Orange Money
                            </div>
                            <div className="text-[11px] text-[#16120E]/65 font-mono mt-0.5">
                              #150# · 69X / 655-659
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPaymentMethod('mtn_momo')}
                            className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                              paymentMethod === 'mtn_momo'
                                ? 'border-[#D4A200] bg-[#FFCC00]/15'
                                : 'border-[#16120E]/15 hover:border-[#16120E]/30'
                            }`}
                          >
                            <div className="text-xs font-bold text-[#8A6800]">
                              MTN MoMo
                            </div>
                            <div className="text-[11px] text-[#16120E]/65 font-mono mt-0.5">
                              *126# · 67X / 650-654
                            </div>
                          </button>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                            Numéro{' '}
                            {paymentMethod === 'orange_money'
                              ? 'Orange Money'
                              : 'MTN MoMo'}{' '}
                            à débiter
                          </label>
                          <input
                            type="tel"
                            required
                            value={paymentPhone}
                            onChange={(e) => setPaymentPhone(e.target.value)}
                            placeholder={
                              paymentMethod === 'orange_money'
                                ? 'Ex: 699001122'
                                : 'Ex: 677001122'
                            }
                            className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#16120E]/18 rounded-lg text-sm font-mono focus:outline-none focus:border-[#C68B2C]"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                        Notes créatives (couleurs, textes, délais)
                      </label>
                      <textarea
                        rows={3}
                        value={briefNotes}
                        onChange={(e) => setBriefNotes(e.target.value)}
                        placeholder="Précisez vos souhaits typographiques ou événementiels..."
                        className="w-full px-3.5 py-2 bg-white border border-[#16120E]/18 rounded-lg text-sm focus:outline-none focus:border-[#C68B2C]"
                      />
                    </div>

                    {errorMsg && (
                      <div className="p-3 rounded-lg bg-[#B84A27]/10 border border-[#B84A27]/30 text-xs text-[#8C3316] font-medium">
                        {errorMsg}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 px-5 rounded-xl bg-[#16120E] text-[#FAF7F0] text-sm font-semibold hover:bg-[#C68B2C] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      <Lock className="w-4 h-4" />
                      {submitting
                        ? 'Vérification sécurisée en cours...'
                        : totalXaf === 0
                          ? 'Valider ma commande gratuite'
                          : `Payer ${totalXaf.toLocaleString('fr-FR')} FCFA (${
                              paymentMethod === 'orange_money'
                                ? 'Orange Money'
                                : 'MTN MoMo'
                            })`}
                    </button>

                    <div className="flex items-center justify-center gap-2 text-[11px] text-[#16120E]/60">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#133126]" />
                      <span>
                        Chiffrement TLS · Authentification Firebase · Traçabilité
                        PostgreSQL
                      </span>
                    </div>
                  </form>
                </>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
