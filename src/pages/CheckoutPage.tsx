import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import { CartEntry } from '../components/CatalogSection';
import { WHATSAPP_BUSINESS_NUMBER } from '../components/WhatsAppWidget';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from '../contexts/RouterContext';
import {
  syncNotificationToFirestore,
  syncOrderToFirestore,
} from '../lib/firebase';

interface CheckoutPageProps {
  cart: CartEntry[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onOrderCreated: (trackingCode: string) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderCreated,
}) => {
  const { navigate } = useRouter();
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
  const [confirmed, setConfirmed] = useState<{
    trackingCode: string;
    paymentReference: string;
    totalAmountXaf: number;
    paymentMethod: string;
  } | null>(null);

  const totalXaf = cart.reduce(
    (sum, entry) => sum + entry.item.priceXaf * entry.quantity,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      try {
        await signIn();
      } catch {
        setErrorMsg('Connexion Google requise pour sécuriser votre commande.');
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
          customerName:
            customerName.trim() || user?.displayName || 'Client NTACE',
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
          // SQL primary persisted
        }
      }

      setConfirmed({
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

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 md:py-16 space-y-8">
      <button
        onClick={() => navigate({ name: 'home' })}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#16120E]/75 hover:text-[#16120E] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour à l’accueil
      </button>

      <div className="space-y-2 pb-6 border-b border-[#16120E]/12">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C68B2C]">
          Paiement Sécurisé Cameroun
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold">
          Finalisation & Règlement Mobile Money
        </h1>
      </div>

      {confirmed ? (
        <div className="bg-white border border-[#133126]/25 rounded-2xl p-8 md:p-10 max-w-2xl space-y-6">
          <div className="flex items-center gap-3 text-[#133126]">
            <CheckCircle2 className="w-8 h-8 shrink-0" />
            <div>
              <h2 className="font-display text-3xl font-semibold">
                Commande confirmée avec succès
              </h2>
              <p className="text-xs text-[#16120E]/65">
                Suivi en temps réel activé sur votre compte NTACE
              </p>
            </div>
          </div>

          <div className="bg-[#FAF7F0] rounded-xl p-5 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#16120E]/65">Code de suivi</span>
              <span className="font-mono font-bold">{confirmed.trackingCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#16120E]/65">Référence Mobile Money</span>
              <span className="font-mono">{confirmed.paymentReference}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#16120E]/65">Montant validé</span>
              <span className="font-mono font-bold tabular-nums">
                {confirmed.totalAmountXaf.toLocaleString('fr-FR')} FCFA
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() =>
                navigate({ name: 'suivi', code: confirmed.trackingCode })
              }
              className="px-5 py-3 rounded-xl bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] cursor-pointer"
            >
              Ouvrir le suivi en temps réel
            </button>
            <a
              href={`https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(
                `Bonjour NTACE, ma commande ${confirmed.trackingCode} (${confirmed.paymentReference}, ${confirmed.totalAmountXaf} FCFA) est confirmée.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl bg-[#133126] text-white text-xs font-semibold hover:bg-[#1b4636] inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Envoyer sur WhatsApp (653 660 293)
            </a>
          </div>
        </div>
      ) : cart.length === 0 ? (
        <div className="bg-white border border-[#16120E]/12 rounded-2xl p-12 text-center space-y-4">
          <h2 className="font-display text-3xl font-semibold">
            Votre panier est actuellement vide
          </h2>
          <p className="text-sm text-[#16120E]/65">
            Choisissez une création dans nos 6 collections pour démarrer votre
            commande.
          </p>
          <button
            onClick={() => navigate({ name: 'collection', category: 'logo' })}
            className="px-5 py-3 rounded-xl bg-[#16120E] text-[#FAF7F0] text-xs font-semibold cursor-pointer"
          >
            Explorer le catalogue
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Cart Items Summary */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#16120E]/12 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold">
                Récapitulatif ({cart.length} ligne{cart.length > 1 ? 's' : ''})
              </h2>

              <div className="space-y-3">
                {cart.map((entry) => (
                  <div
                    key={entry.item.id}
                    className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#16120E]/10 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-[#C68B2C]">
                        {entry.item.code}
                      </p>
                      <p className="text-sm font-semibold truncate">
                        {entry.item.title}
                      </p>
                      {entry.customText && (
                        <p className="text-xs text-[#16120E]/60 truncate">
                          {entry.customText}
                        </p>
                      )}
                      <p className="text-xs font-mono font-semibold mt-1 tabular-nums">
                        {(entry.item.priceXaf * entry.quantity).toLocaleString(
                          'fr-FR'
                        )}{' '}
                        FCFA
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => onUpdateQty(entry.item.id, -1)}
                        aria-label="Diminuer"
                        className="w-7 h-7 rounded border border-[#16120E]/15 flex items-center justify-center bg-white cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-mono tabular-nums">
                        {entry.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQty(entry.item.id, 1)}
                        aria-label="Augmenter"
                        className="w-7 h-7 rounded border border-[#16120E]/15 flex items-center justify-center bg-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => onRemoveItem(entry.item.id)}
                        aria-label="Supprimer"
                        className="w-7 h-7 rounded text-[#B84A27] flex items-center justify-center ml-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#16120E]/10 flex items-center justify-between">
                <span className="text-sm font-medium text-[#16120E]/70">
                  Total vérifié
                </span>
                <span className="font-mono text-2xl font-bold tabular-nums">
                  {totalXaf.toLocaleString('fr-FR')} FCFA
                </span>
              </div>
            </div>
          </div>

          {/* Right: Mobile Money Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white border border-[#16120E]/12 rounded-2xl p-6 md:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                  Nom complet
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={user?.displayName || 'Ex: Amadou Tchuenté'}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                  Téléphone WhatsApp (+237)
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Ex: 653660293"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm font-mono focus:outline-none focus:border-[#C68B2C]"
                />
              </div>
            </div>

            {totalXaf > 0 && (
              <div className="bg-[#FAF7F0] border border-[#16120E]/10 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Smartphone className="w-4 h-4 text-[#C68B2C]" />
                  <span>Sélectionnez votre opérateur Cameroun</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('orange_money')}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'orange_money'
                        ? 'border-[#FF6600] bg-[#FF6600]/8'
                        : 'border-[#16120E]/15 bg-white'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#CC5200]">
                      Orange Money Cameroun
                    </p>
                    <p className="text-xs font-mono text-[#16120E]/65 mt-1">
                      USSD #150# · Préfixes 69X, 655–659
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('mtn_momo')}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'mtn_momo'
                        ? 'border-[#D4A200] bg-[#FFCC00]/15'
                        : 'border-[#16120E]/15 bg-white'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#8A6800]">
                      MTN Mobile Money
                    </p>
                    <p className="text-xs font-mono text-[#16120E]/65 mt-1">
                      USSD *126# · Préfixes 67X, 68X, 650–654
                    </p>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                    Numéro Mobile Money à débiter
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
                    className="w-full px-3.5 py-2.5 bg-white rounded-lg border border-[#16120E]/18 text-sm font-mono focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                Instructions créatives complémentaires
              </label>
              <textarea
                rows={3}
                value={briefNotes}
                onChange={(e) => setBriefNotes(e.target.value)}
                placeholder="Précisez vos textes, couleurs ou échéance souhaitée..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
              />
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-lg bg-[#B84A27]/10 border border-[#B84A27]/30 text-xs text-[#8C3316] font-medium">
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
                  ? 'Valider la commande gratuite'
                  : `Payer ${totalXaf.toLocaleString('fr-FR')} FCFA via ${
                      paymentMethod === 'orange_money'
                        ? 'Orange Money'
                        : 'MTN MoMo'
                    }`}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-[#16120E]/60">
              <ShieldCheck className="w-4 h-4 text-[#133126]" />
              <span>
                Protection des données · Vérification serveur & traçabilité
                PostgreSQL
              </span>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
