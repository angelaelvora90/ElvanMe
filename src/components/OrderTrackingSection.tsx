import { CheckCircle2, Clock, PackageCheck, Search } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface OrderEventItem {
  id: number;
  stage: string;
  title: string;
  description: string;
  createdAt: string;
}

interface TrackedOrder {
  trackingCode: string;
  customerFirstName: string;
  paymentMethod: string;
  paymentStatus: string;
  status: 'received' | 'sketching' | 'designing' | 'review' | 'delivered';
  totalAmountXaf: number;
  estimatedDelivery: string;
  updatedAt: string;
  items: Array<{
    id: number;
    productTitle: string;
    unitPriceXaf: number;
    quantity: number;
  }>;
  events: OrderEventItem[];
}

const ORDERED_STAGES: Array<{
  key: TrackedOrder['status'];
  label: string;
}> = [
  { key: 'received', label: 'Commande reçue' },
  { key: 'sketching', label: 'Esquisse Bantu' },
  { key: 'designing', label: 'Design en cours' },
  { key: 'review', label: 'Révision client' },
  { key: 'delivered', label: 'Livraison HD' },
];

export const OrderTrackingSection: React.FC<{
  initialTrackingCode?: string | null;
}> = ({ initialTrackingCode }) => {
  const { subscribeOrderTracking, registerLiveHandlers, wsConnected } =
    useAuth();
  const [codeInput, setCodeInput] = useState(initialTrackingCode || '');
  const [tracked, setTracked] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchTracking = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setTracked(null);
        setErrorMsg(data.error || 'Commande introuvable.');
      } else {
        setTracked(data);
        subscribeOrderTracking(clean);
      }
    } catch {
      setErrorMsg('Impossible de joindre le service de suivi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTrackingCode) {
      setCodeInput(initialTrackingCode);
      void fetchTracking(initialTrackingCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTrackingCode]);

  useEffect(() => {
    return registerLiveHandlers({
      onOrderUpdated: (payload) => {
        setTracked((prev) => {
          if (!prev || prev.trackingCode !== payload.trackingCode) return prev;
          return {
            ...prev,
            status: payload.status,
            updatedAt: new Date().toISOString(),
            events: payload.event
              ? [...prev.events, payload.event]
              : prev.events,
          };
        });
      },
    });
  }, [registerLiveHandlers]);

  const currentStageIndex = tracked
    ? ORDERED_STAGES.findIndex((s) => s.key === tracked.status)
    : -1;

  return (
    <section
      id="suivi"
      className="py-16 md:py-24 px-6 bg-[#16120E] text-[#FAF7F0]"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#FAF7F0]/12">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#D4A24E]">
              02. Suivi en Temps Réel
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-semibold [text-wrap:balance]">
              Suivez l’avancement de votre création étape par étape
            </h2>
            <p className="text-sm text-[#FAF7F0]/75 leading-relaxed">
              Saisissez votre code de suivi (ex: NTC-2026-...) pour visualiser
              chaque étape de fabrication en direct depuis notre atelier.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void fetchTracking(codeInput);
            }}
            className="flex items-center gap-2 w-full lg:w-auto"
          >
            <div className="relative flex-1 lg:w-72">
              <Search
                className="w-4 h-4 text-[#FAF7F0]/45 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Ex: NTC-2026-A4F102"
                className="w-full pl-10 pr-4 py-3 bg-[#FAF7F0]/8 border border-[#FAF7F0]/20 rounded-lg text-sm font-mono text-[#FAF7F0] placeholder:text-[#FAF7F0]/40 focus:outline-none focus:border-[#D4A24E]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 rounded-lg bg-[#C68B2C] text-[#16120E] text-sm font-semibold hover:bg-[#D4A24E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? 'Recherche...' : 'Localiser'}
            </button>
          </form>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-[#B84A27]/20 border border-[#B84A27]/40 text-sm text-[#FAF7F0]">
            {errorMsg}
          </div>
        )}

        {tracked ? (
          <div className="bg-[#FAF7F0]/5 border border-[#FAF7F0]/14 rounded-2xl p-6 md:p-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#FAF7F0]/12">
              <div>
                <div className="flex items-center gap-3 text-xs font-mono text-[#D4A24E]">
                  <span>{tracked.trackingCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {wsConnected ? 'Flux temps réel actif' : 'Connexion en cours'}
                  </span>
                </div>
                <h3 className="font-display text-3xl font-semibold mt-1">
                  Commande de {tracked.customerFirstName}
                </h3>
              </div>

              <div className="flex items-center gap-6 text-sm">
                <div>
                  <span className="text-xs text-[#FAF7F0]/55 block">
                    Délai estimé
                  </span>
                  <span className="font-medium">{tracked.estimatedDelivery}</span>
                </div>
                <div>
                  <span className="text-xs text-[#FAF7F0]/55 block">
                    Montant
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[#D4A24E]">
                    {tracked.totalAmountXaf.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
              </div>
            </div>

            {/* 5-Step Progress Timeline */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              {ORDERED_STAGES.map((stage, idx) => {
                const done = idx <= currentStageIndex;
                const active = idx === currentStageIndex;
                return (
                  <div
                    key={stage.key}
                    className={`p-4 rounded-xl border transition-colors ${
                      active
                        ? 'bg-[#C68B2C]/20 border-[#D4A24E]'
                        : done
                          ? 'bg-[#FAF7F0]/8 border-[#FAF7F0]/25'
                          : 'bg-transparent border-[#FAF7F0]/10 opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs text-[#D4A24E]">
                        0{idx + 1}
                      </span>
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#D4A24E]" />
                      ) : (
                        <Clock className="w-4 h-4 text-[#FAF7F0]/40" />
                      )}
                    </div>
                    <p className="text-sm font-semibold">{stage.label}</p>
                  </div>
                );
              })}
            </div>

            {/* Event Log & Items */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              <div className="lg:col-span-7 space-y-3">
                <p className="text-xs font-mono uppercase tracking-wider text-[#FAF7F0]/55">
                  Journal d’atelier
                </p>
                <div className="space-y-3">
                  {tracked.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-4 rounded-xl bg-[#FAF7F0]/5 border border-[#FAF7F0]/10 flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#FAF7F0]">
                          {ev.title}
                        </p>
                        <p className="text-xs text-[#FAF7F0]/70 mt-1">
                          {ev.description}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono text-[#FAF7F0]/50 whitespace-nowrap">
                        {new Date(ev.createdAt).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3">
                <p className="text-xs font-mono uppercase tracking-wider text-[#FAF7F0]/55">
                  Créations incluses
                </p>
                <div className="p-4 rounded-xl bg-[#FAF7F0]/5 border border-[#FAF7F0]/10 space-y-2.5">
                  {tracked.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="truncate pr-3">
                        {item.quantity}× {item.productTitle}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#D4A24E] shrink-0">
                        {item.unitPriceXaf === 0
                          ? 'Gratuit'
                          : `${(
                              item.unitPriceXaf * item.quantity
                            ).toLocaleString('fr-FR')} FCFA`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: 'Étape 01 · Validation Mobile Money',
                desc: 'Paiement Orange Money (#150#) ou MTN MoMo (*126#) vérifié instantanément avec code NTC unique.',
              },
              {
                step: 'Étape 02 · Création & Révisions en Direct',
                desc: 'Suivez le passage de l’esquisse Bantu au design haute définition et échangez en direct avec le studio.',
              },
              {
                step: 'Étape 03 · Livraison Multi-Formats HD',
                desc: 'Recevez une notification personnalisée dès que vos fichiers SVG, PNG et PDF CMJN sont prêts.',
              },
            ].map((card) => (
              <div
                key={card.step}
                className="p-6 rounded-2xl bg-[#FAF7F0]/5 border border-[#FAF7F0]/12 space-y-2"
              >
                <PackageCheck className="w-5 h-5 text-[#D4A24E]" />
                <h3 className="font-display text-2xl font-semibold">
                  {card.step}
                </h3>
                <p className="text-sm text-[#FAF7F0]/70 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
