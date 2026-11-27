import {
  ArrowLeft,
  ArrowRight,
  Check,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';
import { BantuDivider } from '../components/BantuMotifs';
import { WHATSAPP_BUSINESS_NUMBER } from '../components/WhatsAppWidget';
import { useRouter } from '../contexts/RouterContext';
import {
  BundlePack,
  CATALOG_ITEMS,
  CatalogItem,
  PACKS_ROYAUX,
  PACKS_ROYAUX_IMAGE,
  REAL_PORTFOLIO_HIGHLIGHTS,
  TESTIMONIALS,
} from '../data/catalog';

interface PacksPageProps {
  onAddBundle: (items: CatalogItem[], packTitle: string) => void;
}

export const PacksPage: React.FC<PacksPageProps> = ({ onAddBundle }) => {
  const { navigate } = useRouter();

  const handleSelectPack = (pack: BundlePack) => {
    const items = pack.itemIds
      .map((id) => CATALOG_ITEMS.find((c) => c.id === id))
      .filter((x): x is CatalogItem => Boolean(x));
    if (items.length > 0) {
      onAddBundle(items, pack.title);
      navigate({ name: 'paiement' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 md:py-14 space-y-14">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-[#16120E]/65">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="inline-flex items-center gap-1.5 font-semibold text-[#16120E]/75 hover:text-[#16120E] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Accueil
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#16120E]">
            Packs Royaux & Réalisations
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate({ name: 'collections' })}
          className="text-xs font-semibold text-[#C68B2C] hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          Voir les 6 catalogues individuels
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Packs Royaux Section */}
      <section className="bg-[#16120E] text-[#FAF7F0] rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 relative min-h-[280px]">
          <img
            src={PACKS_ROYAUX_IMAGE}
            alt="Packs Royaux NTACE — Identité visuelle complète"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#16120E]/85 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <p className="text-xs font-mono text-[#D4A24E] uppercase tracking-wider">
              01. Formules Combinées
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold mt-1">
              Les Packs Royaux NTACE
            </h1>
          </div>
        </div>

        <div className="lg:col-span-7 p-8 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {PACKS_ROYAUX.map((pack) => (
            <div
              key={pack.id}
              className="bg-[#FAF7F0]/6 border border-[#FAF7F0]/14 rounded-2xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono text-[#D4A24E]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Formule Clé en Main</span>
                </div>
                <h2 className="font-display text-2xl font-semibold">
                  {pack.title}
                </h2>
                <p className="text-xs text-[#FAF7F0]/75 leading-relaxed">
                  {pack.subtitle}
                </p>
                <ul className="space-y-1.5 pt-2 text-xs text-[#FAF7F0]/85">
                  {pack.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#D4A24E] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#FAF7F0]/12 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs line-through text-[#FAF7F0]/45 font-mono tabular-nums">
                    {pack.originalPriceXaf.toLocaleString('fr-FR')} FCFA
                  </span>
                  <span className="font-mono text-lg font-bold text-[#D4A24E] tabular-nums">
                    {pack.packPriceXaf.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
                <button
                  onClick={() => handleSelectPack(pack)}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#C68B2C] text-[#16120E] text-xs font-semibold hover:bg-[#D4A24E] transition-colors cursor-pointer"
                >
                  Commander ce pack
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <BantuDivider />

      {/* Real Studio Artwork Showcase */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#16120E]/12">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C68B2C]">
              02. Galerie de Réalisations
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#16120E] [text-wrap:balance]">
              Aperçu authentique de nos créations graphiques
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'collections' })}
            className="px-4 py-2.5 rounded-xl bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Voir tous les catalogues
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {REAL_PORTFOLIO_HIGHLIGHTS.map((work, idx) => (
            <motion.button
              key={work.itemId}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.03 }}
              onClick={() =>
                navigate({ name: 'atelier', itemId: work.itemId })
              }
              className="group text-left bg-white border border-[#16120E]/10 rounded-2xl overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="aspect-[4/3] w-full bg-[#16120E] overflow-hidden relative">
                <img
                  src={work.image}
                  alt={work.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                />
              </div>
              <div className="p-3.5 space-y-0.5">
                <p className="text-[11px] font-mono text-[#C68B2C] truncate">
                  {work.categoryLabel}
                </p>
                <p className="font-display text-lg font-semibold text-[#16120E] truncate">
                  {work.title}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Client Testimonials & Trust */}
      <section className="space-y-8 pt-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#16120E]/12">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C68B2C]">
              03. Preuve & Confiance
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#16120E] mt-1">
              Ils rayonnent avec l’empreinte NTACE
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#133126] font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>Données protégées · Support WhatsApp +237 653 660 293</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-white border border-[#16120E]/10 rounded-2xl p-6 flex flex-col justify-between gap-5"
            >
              <p className="text-sm text-[#16120E]/80 leading-relaxed italic">
                « {t.quote} »
              </p>
              <div className="pt-3 border-t border-[#16120E]/8">
                <p className="text-sm font-semibold text-[#16120E]">{t.name}</p>
                <p className="text-xs text-[#16120E]/60">
                  {t.role} · {t.organization}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#F2ECE0] border border-[#16120E]/10 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h3 className="font-display text-2xl font-semibold">
              Besoin d’un pack sur mesure pour votre entreprise ou cérémonie ?
            </h3>
            <p className="text-sm text-[#16120E]/70">
              Discutez directement avec notre atelier via l’Espace Client ou
              sur WhatsApp Business.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() =>
                navigate({ name: 'espace-client', tab: 'chat' })
              }
              className="px-5 py-3 rounded-xl bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] transition-colors cursor-pointer"
            >
              Ouvrir le Chat Direct
            </button>
            <a
              href={`https://wa.me/${WHATSAPP_BUSINESS_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl bg-[#133126] text-white text-xs font-semibold hover:bg-[#1b4636] inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-[#D4A24E]" />
              WhatsApp 653 660 293
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
