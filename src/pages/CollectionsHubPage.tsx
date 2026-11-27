import { ArrowLeft, ArrowRight, Layers, Search } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useMemo, useState } from 'react';
import { BantuArtworkPreview, BantuDivider } from '../components/BantuMotifs';
import { useRouter } from '../contexts/RouterContext';
import {
  CATALOG_ITEMS,
  CATEGORIES,
  ServiceCategoryId,
} from '../data/catalog';

type HubFilter = 'all' | 'branding' | 'events' | 'free';

const GROUP_MAP: Record<ServiceCategoryId, HubFilter> = {
  logo: 'branding',
  banniere: 'branding',
  flyers: 'events',
  cv_gratuit: 'free',
  carte_voeux: 'events',
  carte_invitation: 'events',
};

export const CollectionsHubPage: React.FC = () => {
  const { navigate } = useRouter();
  const [filter, setFilter] = useState<HubFilter>('all');
  const [query, setQuery] = useState('');

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.filter((cat) => {
      if (filter !== 'all' && GROUP_MAP[cat.id] !== filter) return false;
      if (!q) return true;
      return (
        cat.label.toLowerCase().includes(q) ||
        cat.tagline.toLowerCase().includes(q) ||
        cat.shortLabel.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 md:py-14 space-y-10">
      {/* Breadcrumb + Back */}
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
            Catalogues des Collections
          </span>
        </div>

        <span className="text-xs font-mono text-[#C68B2C]">
          6 Univers · 156 Modèles Sur Mesure
        </span>
      </div>

      {/* Editorial Header & Filter Toolbar */}
      <div className="bg-white border border-[#16120E]/12 rounded-2xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C68B2C]">
              Nos Catalogues de Produits
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-semibold text-[#16120E] [text-wrap:balance]">
              Choisissez votre collection de créations
            </h1>
            <p className="text-sm md:text-base text-[#16120E]/75 leading-relaxed">
              Chaque catégorie ci-dessous donne accès à sa propre page web
              dédiée comprenant 26 exemples uniques, filtres par motifs Bantu
              et personnalisation en direct dans l’atelier.
            </p>
          </div>

          <div className="w-full lg:w-80 relative">
            <Search
              className="w-4 h-4 text-[#16120E]/45 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chercher un catalogue (logo, CV, flyer...)"
              className="w-full pl-10 pr-4 py-2.5 bg-[#FAF7F0] border border-[#16120E]/15 rounded-xl text-sm focus:outline-none focus:border-[#C68B2C]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#16120E]/8">
          {(
            [
              { id: 'all', label: 'Tous les catalogues (6)' },
              { id: 'branding', label: 'Identité & Digital (Logos, Bannières)' },
              {
                id: 'events',
                label: 'Print & Cérémonies (Flyers, Vœux, Invitations)',
              },
              { id: 'free', label: 'Offre Gratuite (26 CV A4)' },
            ] as Array<{ id: HubFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#16120E] text-[#FAF7F0]'
                  : 'bg-[#F2ECE0] text-[#16120E]/75 hover:text-[#16120E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6 Collection Pages Showcase */}
      {filteredCategories.length === 0 ? (
        <div className="bg-white border border-[#16120E]/10 rounded-2xl p-12 text-center space-y-3">
          <p className="font-display text-2xl font-semibold">
            Aucun catalogue ne correspond à cette recherche
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
            className="px-4 py-2 rounded-lg bg-[#16120E] text-[#FAF7F0] text-xs font-semibold cursor-pointer"
          >
            Afficher les 6 catalogues
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredCategories.map((cat, idx) => {
            const sampleItems = CATALOG_ITEMS.filter(
              (item) => item.category === cat.id
            ).slice(0, 3);
            const firstItem = sampleItems[0];

            return (
              <motion.article
                key={cat.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: idx * 0.04 }}
                className="group bg-white border border-[#16120E]/12 rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all"
              >
                {/* Collection Header Banner */}
                <div>
                  <div
                    onClick={() =>
                      navigate({ name: 'collection', category: cat.id })
                    }
                    className="aspect-[16/9] w-full relative overflow-hidden bg-[#16120E] cursor-pointer"
                  >
                    <img
                      src={cat.heroImage}
                      alt={cat.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#16120E]/85 via-[#16120E]/20 to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-[#FAF7F0]">
                      <div>
                        <p className="text-xs font-mono text-[#D4A24E] uppercase tracking-wider">
                          Catalogue 0{idx + 1} · {cat.count} créations
                        </p>
                        <h2 className="font-display text-3xl font-semibold mt-0.5">
                          {cat.label}
                        </h2>
                      </div>
                      <span className="text-xs font-mono tabular-nums whitespace-nowrap shrink-0">
                        {cat.basePriceLabel}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 space-y-5">
                    <p className="text-sm text-[#16120E]/75 leading-relaxed">
                      {cat.tagline}
                    </p>

                    {firstItem && (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#16120E]/60">
                        <span>{firstItem.dimensions}</span>
                        <span aria-hidden="true">·</span>
                        <span>Formats : {firstItem.formats.join(', ')}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {firstItem.deliveryHours === 0
                            ? 'Téléchargement immédiat'
                            : `Livraison ${firstItem.deliveryHours}h`}
                        </span>
                      </div>
                    )}

                    {/* 3 Live Model Previews from this Collection */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-[#16120E]/55">
                        Aperçu de la collection :
                      </p>
                      <div className="grid grid-cols-3 gap-3">
                        {sampleItems.map((sample) => (
                          <button
                            key={sample.id}
                            type="button"
                            onClick={() =>
                              navigate({ name: 'atelier', itemId: sample.id })
                            }
                            className="group/thumb text-left rounded-xl overflow-hidden border border-[#16120E]/10 hover:border-[#C68B2C] transition-colors cursor-pointer"
                          >
                            <div className="aspect-[4/3] w-full overflow-hidden">
                              <BantuArtworkPreview item={sample} compact />
                            </div>
                            <p className="px-2 py-1.5 text-[11px] font-medium text-[#16120E] truncate bg-[#FAF7F0]">
                              {sample.title}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Primary CTA to Open Dedicated Collection Page */}
                <div className="px-6 pb-6 pt-3 border-t border-[#16120E]/8 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      navigate({ name: 'collection', category: cat.id })
                    }
                    className="flex-1 py-3 px-4 rounded-xl bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <Layers className="w-4 h-4" />
                    Ouvrir la page {cat.shortLabel} ({cat.count} modèles)
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {cat.id === 'cv_gratuit' && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate({ name: 'atelier', itemId: 'cv_gratuit_001' })
                      }
                      className="py-3 px-4 rounded-xl bg-[#133126] text-white text-xs font-semibold hover:bg-[#1a4334] whitespace-nowrap cursor-pointer"
                    >
                      Atelier CV Direct
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <BantuDivider />
    </div>
  );
};
