import {
  Check,
  Download,
  Eye,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useMemo, useState } from 'react';
import {
  CATALOG_ITEMS,
  CATEGORIES,
  CatalogItem,
  ServiceCategoryId,
} from '../data/catalog';
import {
  BantuArtworkPreview,
  downloadFreeCvTemplate,
} from './BantuMotifs';

export interface CartEntry {
  item: CatalogItem;
  quantity: number;
  customText: string;
}

interface CatalogSectionProps {
  onAddToCart: (item: CatalogItem, customText?: string) => void;
  onFreeCvClaimed?: (item: CatalogItem, customName: string) => void;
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

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  onAddToCart,
  onFreeCvClaimed,
}) => {
  const [activeCategory, setActiveCategory] =
    useState<ServiceCategoryId>('logo');
  const [activeStyle, setActiveStyle] =
    useState<'all' | CatalogItem['motifStyle']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(26);
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const activeCategoryMeta = useMemo(
    () => CATEGORIES.find((c) => c.id === activeCategory) ?? CATEGORIES[0],
    [activeCategory]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (item.category !== activeCategory) return false;
      if (activeStyle !== 'all' && item.motifStyle !== activeStyle) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.clientSector.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.motifStyle.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, activeStyle, searchQuery]);

  const displayedItems = filteredItems.slice(0, visibleCount);

  const handleQuickAdd = (item: CatalogItem, text?: string) => {
    onAddToCart(item, text);
    setJustAddedId(item.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === item.id ? null : curr));
    }, 1400);
  };

  const openModal = (item: CatalogItem) => {
    setSelectedItem(item);
    setCustomTitle('');
    setCustomRole('');
  };

  return (
    <section id="catalogue" className="py-16 md:py-24 px-6 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#16120E]/12">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C68B2C] font-medium">
            01. Portfolio & Catalogue Interactif
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-[#16120E] [text-wrap:balance]">
            26 créations distinctes pour chacun de nos 6 métiers numériques
          </h2>
          <p className="text-base text-[#16120E]/70 leading-relaxed">
            Explorez 156 pièces originales inspirées des motifs royaux Bantu.
            Chaque modèle est personnalisable à vos couleurs, avec 26 CV
            entièrement gratuits.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-80 shrink-0">
          <Search
            className="w-4 h-4 text-[#16120E]/45 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un modèle, secteur, code..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#16120E]/15 rounded-lg text-sm text-[#16120E] placeholder:text-[#16120E]/40 focus:outline-none focus:border-[#C68B2C]"
          />
        </div>
      </div>

      {/* Category Switcher (6 Categories × 26 Models) */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {CATEGORIES.map((cat) => {
          const isActive = cat.id === activeCategory;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                setVisibleCount(26);
              }}
              className={`text-left p-4 rounded-xl border transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-[#16120E] text-[#FAF7F0] border-[#16120E] shadow-sm'
                  : 'bg-[#F2ECE0]/65 text-[#16120E] border-[#16120E]/10 hover:border-[#C68B2C]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold whitespace-nowrap truncate">
                  {cat.shortLabel}
                </span>
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isActive ? 'text-[#C68B2C]' : 'text-[#16120E]/55'
                  }`}
                >
                  {cat.count}
                </span>
              </div>
              <p
                className={`text-xs mt-1.5 truncate ${
                  isActive ? 'text-[#FAF7F0]/75' : 'text-[#16120E]/60'
                }`}
              >
                {cat.basePriceLabel}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Category Showcase Banner + Studio Photography */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-[#16120E]/10 rounded-2xl overflow-hidden">
        <div className="lg:col-span-5 relative min-h-[220px] bg-[#16120E]">
          <img
            src={activeCategoryMeta.heroImage}
            alt={activeCategoryMeta.label}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#16120E]/85 via-[#16120E]/20 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 text-[#FAF7F0]">
            <p className="text-xs font-mono text-[#D4A24E] uppercase tracking-wider">
              Collection {activeCategoryMeta.shortLabel} · 26 modèles uniques
            </p>
            <p className="font-display text-2xl font-semibold mt-0.5">
              {activeCategoryMeta.label}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#16120E]/60">
              <span>{activeCategoryMeta.basePriceLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{filteredItems.length} résultats affichés</span>
              <span aria-hidden="true">·</span>
              <span>Formats vectoriels & print HD</span>
            </div>
            <p className="text-base text-[#16120E]/80 leading-relaxed">
              {activeCategoryMeta.tagline}
            </p>
          </div>

          {/* Style Filter Controls */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-[#16120E]/60 block">
              Filtrer par héritage esthétique :
            </span>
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

      {/* 26-Item Portfolio Grid */}
      {displayedItems.length === 0 ? (
        <div className="mt-10 p-12 text-center bg-white border border-[#16120E]/10 rounded-2xl">
          <p className="font-display text-2xl font-semibold">
            Aucun modèle ne correspond à votre filtre
          </p>
          <p className="text-sm text-[#16120E]/65 mt-2">
            Réinitialisez votre recherche pour parcourir les 26 créations de
            cette catégorie.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setActiveStyle('all');
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-[#16120E] text-[#FAF7F0] text-sm font-medium cursor-pointer"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedItems.map((item) => {
            const added = justAddedId === item.id;
            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="group bg-white border border-[#16120E]/10 rounded-2xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
              >
                {/* Artwork Preview (4:3) */}
                <div
                  onClick={() => openModal(item)}
                  className="aspect-[4/3] w-full relative cursor-pointer overflow-hidden"
                >
                  <BantuArtworkPreview item={item} compact />
                  <div className="absolute inset-0 bg-[#16120E]/0 group-hover:bg-[#16120E]/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <span className="px-3.5 py-2 rounded-lg bg-[#FAF7F0] text-[#16120E] text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                      <Eye className="w-3.5 h-3.5" />
                      Aperçu & Personnaliser
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-[#16120E]/55">
                      <span className="font-mono">{item.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.motifStyle}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#16120E] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#16120E]/65">
                      {item.clientSector} · {item.formats.join(' / ')}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#16120E]/8 flex items-center justify-between gap-3">
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#16120E]">
                      {item.priceXaf === 0
                        ? '0 FCFA · Gratuit'
                        : `${item.priceXaf.toLocaleString('fr-FR')} FCFA`}
                    </span>

                    <div className="flex items-center gap-2">
                      {item.category === 'cv_gratuit' ? (
                        <button
                          onClick={() => openModal(item)}
                          className="px-3.5 py-2 rounded-lg bg-[#133126] text-[#FAF7F0] text-xs font-semibold hover:bg-[#1b4636] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Télécharger
                        </button>
                      ) : (
                        <button
                          onClick={() => handleQuickAdd(item)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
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
                              Commander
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

      {/* Lightbox & Customization Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#16120E]/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FAF7F0] border border-[#16120E]/15 rounded-2xl max-w-4xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-2xl"
            >
              <div className="md:col-span-7 aspect-[4/3] md:aspect-auto md:min-h-[420px]">
                <BantuArtworkPreview
                  item={selectedItem}
                  customText={customTitle}
                />
              </div>

              <div className="md:col-span-5 p-6 md:p-7 flex flex-col justify-between gap-6 bg-white">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono text-[#C68B2C]">
                        {selectedItem.code} · {selectedItem.motifStyle}
                      </p>
                      <h3 className="font-display text-3xl font-semibold text-[#16120E] mt-1">
                        {selectedItem.title}
                      </h3>
                    </div>
                    <button
                      onClick={() => setSelectedItem(null)}
                      aria-label="Fermer l'aperçu"
                      className="p-2 rounded-lg text-[#16120E]/60 hover:bg-[#F2ECE0] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <p className="text-sm text-[#16120E]/70">
                    {selectedItem.subtitle}. Formats livrés :{' '}
                    {selectedItem.formats.join(', ')} ({selectedItem.dimensions}
                    ).
                  </p>

                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#16120E]/75 mb-1">
                        {selectedItem.category === 'cv_gratuit'
                          ? 'Votre Nom & Prénom sur le CV'
                          : 'Texte / Nom de marque à personnaliser'}
                      </label>
                      <input
                        type="text"
                        value={customTitle}
                        onChange={(e) => setCustomTitle(e.target.value)}
                        placeholder={
                          selectedItem.category === 'cv_gratuit'
                            ? 'Ex: Jean-Paul Mbarga'
                            : 'Ex: Maison Sawa Couture'
                        }
                        className="w-full px-3.5 py-2 rounded-lg border border-[#16120E]/20 text-sm focus:outline-none focus:border-[#C68B2C]"
                      />
                    </div>

                    {selectedItem.category === 'cv_gratuit' && (
                      <div>
                        <label className="block text-xs font-semibold text-[#16120E]/75 mb-1">
                          Intitulé du poste visé
                        </label>
                        <input
                          type="text"
                          value={customRole}
                          onChange={(e) => setCustomRole(e.target.value)}
                          placeholder="Ex: Directeur Financier / Ingénieur Cloud"
                          className="w-full px-3.5 py-2 rounded-lg border border-[#16120E]/20 text-sm focus:outline-none focus:border-[#C68B2C]"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-[#16120E]/10">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#16120E]/60">Tarif</span>
                    <span className="font-mono text-lg font-semibold tabular-nums">
                      {selectedItem.priceXaf === 0
                        ? '0 FCFA · Gratuit'
                        : `${selectedItem.priceXaf.toLocaleString('fr-FR')} FCFA`}
                    </span>
                  </div>

                  {selectedItem.category === 'cv_gratuit' ? (
                    <div className="grid grid-cols-1 gap-2.5">
                      <button
                        onClick={() => {
                          downloadFreeCvTemplate(selectedItem, {
                            fullName: customTitle,
                            jobTitle: customRole,
                          });
                          onFreeCvClaimed?.(selectedItem, customTitle);
                        }}
                        className="w-full py-3 px-4 rounded-lg bg-[#133126] text-white text-sm font-semibold hover:bg-[#1a4334] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Télécharger ce CV Gratuit (HTML / PDF)
                      </button>
                      <button
                        onClick={() => {
                          handleQuickAdd(selectedItem, customTitle);
                          setSelectedItem(null);
                        }}
                        className="w-full py-2.5 px-4 rounded-lg border border-[#16120E]/20 text-xs font-semibold text-[#16120E] hover:bg-[#F2ECE0] transition-colors cursor-pointer"
                      >
                        Enregistrer aussi dans mes commandes (0 FCFA)
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        handleQuickAdd(selectedItem, customTitle);
                        setSelectedItem(null);
                      }}
                      className="w-full py-3 px-4 rounded-lg bg-[#16120E] text-[#FAF7F0] text-sm font-semibold hover:bg-[#C68B2C] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Ajouter au panier & Commander
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
