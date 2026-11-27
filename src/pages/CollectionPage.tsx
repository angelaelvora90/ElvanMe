import {
  ArrowLeft,
  Check,
  Download,
  Heart,
  Palette,
  Plus,
  Search,
} from 'lucide-react';
import { motion } from 'motion/react';
import React, { useMemo, useState } from 'react';
import {
  BantuArtworkPreview,
  downloadFreeCvTemplate,
} from '../components/BantuMotifs';
import { useRouter } from '../contexts/RouterContext';
import {
  CATALOG_ITEMS,
  CATEGORIES,
  CatalogItem,
  ServiceCategoryId,
} from '../data/catalog';

interface CollectionPageProps {
  category: ServiceCategoryId;
  favoriteIds: string[];
  onToggleFavorite: (itemId: string) => void;
  onAddToCart: (item: CatalogItem, customText?: string) => void;
}

const MOTIF_STYLES: Array<'all' | CatalogItem['motifStyle']> = [
  'all',
  'Bamileke Or & Ébène',
  'Ndop Indigo',
  'Savane Terracotta',
  'Littoral Émeraude',
  'Fang Sculpté',
  'Sawa Nacre',
];

export const CollectionPage: React.FC<CollectionPageProps> = ({
  category,
  favoriteIds,
  onToggleFavorite,
  onAddToCart,
}) => {
  const { navigate } = useRouter();
  const [activeStyle, setActiveStyle] =
    useState<'all' | CatalogItem['motifStyle']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const meta = useMemo(
    () => CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0],
    [category]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (item.category !== category) return false;
      if (activeStyle !== 'all' && item.motifStyle !== activeStyle) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.clientSector.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.motifStyle.toLowerCase().includes(q)
      );
    });
  }, [activeStyle, category, searchQuery]);

  const cardAspectClass =
    category === 'logo'
      ? 'aspect-square'
      : category === 'banniere'
        ? 'aspect-[16/10]'
        : category === 'flyers' || category === 'cv_gratuit'
          ? 'aspect-[3/4]'
          : 'aspect-[4/3]';

  const handleQuickAdd = (item: CatalogItem) => {
    onAddToCart(item);
    setJustAddedId(item.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === item.id ? null : curr));
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 md:py-14 space-y-10">
      {/* Breadcrumb + Collection Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-[#16120E]/65">
          <button
            type="button"
            onClick={() => navigate({ name: 'collections' })}
            className="inline-flex items-center gap-1.5 font-semibold text-[#16120E]/75 hover:text-[#16120E] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Tous les catalogues
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#16120E]">{meta.shortLabel}</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => {
            const active = c.id === category;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setActiveStyle('all');
                  setSearchQuery('');
                  navigate({ name: 'collection', category: c.id });
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#16120E] text-[#FAF7F0]'
                    : 'bg-[#F2ECE0] text-[#16120E]/75 hover:text-[#16120E]'
                }`}
              >
                {c.shortLabel} ({c.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Dedicated Collection Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-[#16120E]/12 rounded-2xl overflow-hidden">
        <div className="lg:col-span-5 relative min-h-[240px] bg-[#16120E]">
          <img
            src={meta.heroImage}
            alt={meta.label}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#16120E]/80 via-[#16120E]/20 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 text-[#FAF7F0]">
            <p className="text-xs font-mono text-[#D4A24E] uppercase tracking-wider">
              Collection Dédiée · 26 exemples
            </p>
            <h1 className="font-display text-3xl font-semibold mt-0.5">
              {meta.label}
            </h1>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#16120E]/60">
              <span>{meta.basePriceLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{filteredItems.length} œuvres affichées</span>
              <span aria-hidden="true">·</span>
              <span>Atelier interactif en direct inclus</span>
            </div>
            <p className="text-base text-[#16120E]/80 leading-relaxed">
              {meta.tagline}
            </p>
            {category === 'cv_gratuit' && (
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigate({ name: 'atelier', itemId: 'cv_gratuit_001' })
                  }
                  className="px-5 py-2.5 rounded-xl bg-[#133126] text-white text-xs font-semibold hover:bg-[#1a4334] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Palette className="w-4 h-4 text-[#D4A24E]" />
                  Ouvrir l’Atelier CV Complet (Formulaire A4 + PDF)
                </button>
                <span className="text-xs text-[#16120E]/60">
                  Photo, expériences, formations, compétences & langues
                </span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#16120E]/45 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Rechercher parmi les 26 ${meta.shortLabel.toLowerCase()}...`}
                className="w-full pl-10 pr-4 py-2.5 bg-[#FAF7F0] border border-[#16120E]/15 rounded-lg text-sm focus:outline-none focus:border-[#C68B2C]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {MOTIF_STYLES.map((style) => {
                const selected = activeStyle === style;
                return (
                  <button
                    key={style}
                    onClick={() => setActiveStyle(style)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-[#C68B2C] text-white'
                        : 'bg-[#F2ECE0] text-[#16120E]/75 hover:text-[#16120E]'
                    }`}
                  >
                    {style === 'all' ? 'Tous les styles (26)' : style}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 26-Model Gallery Grid */}
      {filteredItems.length === 0 ? (
        <div className="p-12 bg-white border border-[#16120E]/10 rounded-2xl text-center space-y-3">
          <p className="font-display text-2xl font-semibold">
            Aucun modèle trouvé pour ce filtre
          </p>
          <button
            onClick={() => {
              setActiveStyle('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-lg bg-[#16120E] text-[#FAF7F0] text-xs font-semibold cursor-pointer"
          >
            Afficher les 26 créations
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const isFav = favoriteIds.includes(item.id);
            const added = justAddedId === item.id;
            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="group bg-white border border-[#16120E]/10 rounded-2xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all"
              >
                <div
                  onClick={() =>
                    navigate({ name: 'atelier', itemId: item.id })
                  }
                  className={`${cardAspectClass} w-full relative cursor-pointer overflow-hidden`}
                >
                  <BantuArtworkPreview item={item} compact />
                  <button
                    type="button"
                    aria-label={
                      isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(item.id);
                    }}
                    className={`absolute top-3 right-3 z-20 w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                      isFav
                        ? 'bg-[#B84A27] text-white border-[#B84A27]'
                        : 'bg-[#16120E]/55 text-[#FAF7F0] border-[#FAF7F0]/25 hover:bg-[#16120E]'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`}
                    />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-[#16120E]/55">
                      <span className="font-mono">{item.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.motifStyle}</span>
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#16120E] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#16120E]/65">
                      {item.clientSector} · {item.formats.join(' / ')}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#16120E]/8 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        {item.priceXaf === 0
                          ? '0 FCFA · Gratuit'
                          : `${item.priceXaf.toLocaleString('fr-FR')} FCFA`}
                      </span>
                      <button
                        onClick={() =>
                          navigate({ name: 'atelier', itemId: item.id })
                        }
                        className="text-xs font-semibold text-[#C68B2C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Palette className="w-3.5 h-3.5" />
                        Ouvrir dans l’Atelier
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() =>
                          navigate({ name: 'atelier', itemId: item.id })
                        }
                        className="py-2 px-3 rounded-lg border border-[#16120E]/18 text-xs font-semibold text-[#16120E] hover:bg-[#F2ECE0] cursor-pointer whitespace-nowrap"
                      >
                        {item.category === 'cv_gratuit'
                          ? 'Remplir ce CV'
                          : 'Personnaliser'}
                      </button>

                      {item.category === 'cv_gratuit' ? (
                        item.samplePdfUrl ? (
                          <a
                            href={item.samplePdfUrl}
                            download
                            className="py-2 px-3 rounded-lg bg-[#133126] text-white text-xs font-semibold hover:bg-[#1a4334] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5" />
                            PDF Prêt
                          </a>
                        ) : (
                          <button
                            onClick={() => downloadFreeCvTemplate(item, {})}
                            className="py-2 px-3 rounded-lg bg-[#133126] text-white text-xs font-semibold hover:bg-[#1a4334] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Modèle HTML
                          </button>
                        )
                      ) : (
                        <button
                          onClick={() => handleQuickAdd(item)}
                          className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                            added
                              ? 'bg-[#133126] text-white'
                              : 'bg-[#16120E] text-[#FAF7F0] hover:bg-[#C68B2C]'
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Ajouté
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              Panier
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
};
