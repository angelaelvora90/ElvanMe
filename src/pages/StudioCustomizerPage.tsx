import {
  ArrowLeft,
  Check,
  Heart,
  Maximize2,
  ShoppingBag,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  BANTU_PALETTES,
  BantuArtworkPreview,
  LogoShapeVariant,
  PaletteOverride,
} from '../components/BantuMotifs';
import { CvAtelierWorkspace } from '../components/CvAtelierWorkspace';
import { useRouter } from '../contexts/RouterContext';
import { CatalogItem, findCatalogItemById } from '../data/catalog';

interface StudioCustomizerPageProps {
  itemId: string;
  favoriteIds: string[];
  onToggleFavorite: (itemId: string) => void;
  onAddToCart: (item: CatalogItem, customText?: string) => void;
}

const LOGO_SHAPES: Array<{ id: LogoShapeVariant; label: string }> = [
  { id: 'auto', label: 'Motif original' },
  { id: 'crown', label: 'Couronne' },
  { id: 'diamond', label: 'Losange Ndop' },
  { id: 'shield', label: 'Bouclier' },
  { id: 'circle', label: 'Cercle Royal' },
];

export const StudioCustomizerPage: React.FC<StudioCustomizerPageProps> = ({
  itemId,
  favoriteIds,
  onToggleFavorite,
  onAddToCart,
}) => {
  const { navigate } = useRouter();
  const item = useMemo(() => findCatalogItemById(itemId), [itemId]);

  const [customHeadline, setCustomHeadline] = useState('');
  const [customSubline, setCustomSubline] = useState('');
  const [customMetaLine, setCustomMetaLine] = useState('');
  const [customDetails, setCustomDetails] = useState('');
  const [monogram, setMonogram] = useState('');
  const [logoShape, setLogoShape] = useState<LogoShapeVariant>('auto');
  const [lightSurface, setLightSurface] = useState(false);
  const [extraBriefNotes, setExtraBriefNotes] = useState('');
  const [selectedPalette, setSelectedPalette] =
    useState<PaletteOverride | null>(null);
  const [preferMockup, setPreferMockup] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold">
          Modèle introuvable dans l’atelier
        </h1>
        <button
          onClick={() => navigate({ name: 'collection', category: 'logo' })}
          className="px-5 py-2.5 rounded-lg bg-[#16120E] text-[#FAF7F0] text-sm font-semibold cursor-pointer"
        >
          Retourner aux collections
        </button>
      </div>
    );
  }

  // Dedicated Full-Featured A4 CV Builder for Free CV Category
  if (item.category === 'cv_gratuit') {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8 md:py-12 space-y-6">
        <button
          type="button"
          onClick={() =>
            navigate({ name: 'collection', category: 'cv_gratuit' })
          }
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#16120E]/75 hover:text-[#16120E] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux 26 modèles de CV Gratuits
        </button>

        <CvAtelierWorkspace
          initialItem={item}
          favoriteIds={favoriteIds}
          onToggleFavorite={onToggleFavorite}
          onSaveToOrders={(cvItem, label) => onAddToCart(cvItem, label)}
        />
      </div>
    );
  }

  const isFav = favoriteIds.includes(item.id);

  const fieldLabels = (() => {
    switch (item.category) {
      case 'logo':
        return {
          headlineLabel: 'Nom de votre marque / entreprise',
          headlinePlaceholder: 'Ex: Maison Sawa Couture',
          sublineLabel: 'Slogan ou domaine d’activité',
          sublinePlaceholder: 'Ex: Haute Couture Africaine · Douala',
          metaLabel: 'Site web ou mention complémentaire (optionnel)',
          metaPlaceholder: 'Ex: Depuis 2018 · www.maisonsawa.cm',
          detailsLabel: '',
          detailsPlaceholder: '',
        };
      case 'banniere':
        return {
          headlineLabel: 'Titre principal de la bannière',
          headlinePlaceholder: 'Ex: Nouvelle Collection Ndop 2026',
          sublineLabel: 'Accroche supérieure / Marque',
          sublinePlaceholder: 'Ex: Atelier NTACE · Livraison Partout',
          metaLabel: 'Bouton d’action / Coordonnées visibles',
          metaPlaceholder: 'Ex: Commander sur WhatsApp · 653 660 293',
          detailsLabel: 'Format cible & sous-texte descriptif',
          detailsPlaceholder: 'Ex: Couverture Facebook & LinkedIn · -20% ce mois',
        };
      case 'flyers':
        return {
          headlineLabel: 'Titre de l’événement ou de l’offre',
          headlinePlaceholder: 'Ex: Grand Salon de l’Artisanat Bantu',
          sublineLabel: 'Catégorie / Organisateur',
          sublinePlaceholder: 'Ex: Édition Prestige · Douala Bonanjo',
          metaLabel: 'Date, Heure & Tarif / Accès',
          metaPlaceholder: 'Ex: 15 Décembre 2026 · 18h00 · Entrée Libre',
          detailsLabel: 'Points forts / Lieu & Infoline',
          detailsPlaceholder:
            'Ex: Défilé, exposition d’art, concert acoustique · Hôtel Sawa',
        };
      case 'carte_voeux':
        return {
          headlineLabel: 'Titre des vœux',
          headlinePlaceholder: 'Ex: Meilleurs Vœux de Prospérité 2027',
          sublineLabel: 'Signataire / Entreprise ou Famille',
          sublinePlaceholder: 'Ex: La Direction Générale · Groupe Akwa',
          metaLabel: 'Occasion célébrée',
          metaPlaceholder: 'Ex: Fêtes de fin d’année · Vœux Royaux',
          detailsLabel: 'Message de vœux complet',
          detailsPlaceholder:
            'Ex: Que cette nouvelle année rayonne de santé, de paix et de succès partagés.',
        };
      case 'carte_invitation':
      default:
        return {
          headlineLabel: 'Noms des hôtes / mariés / célébrés',
          headlinePlaceholder: 'Ex: Marie-Claire & Rodrigue Mbella',
          sublineLabel: 'Lieu de réception & Ville',
          sublinePlaceholder: 'Ex: Palais des Congrès · Yaoundé',
          metaLabel: 'Type de cérémonie & Date',
          metaPlaceholder: 'Ex: Cérémonie de Dot · Samedi 22 Août 2026 à 15h',
          detailsLabel: 'Code vestimentaire & Consignes RSVP',
          detailsPlaceholder:
            'Ex: Tenue traditionnelle Ndop & Or exigée · RSVP +237 6XX XX XX XX',
        };
    }
  })();

  const handleOrderNow = () => {
    const paletteLabel =
      BANTU_PALETTES.find(
        (p) =>
          p.primaryColor === selectedPalette?.primaryColor &&
          p.accentColor === selectedPalette?.accentColor
      )?.label || item.motifStyle;

    const customSummary = [
      customHeadline && `Titre: ${customHeadline}`,
      customSubline && `Sous-titre: ${customSubline}`,
      customMetaLine && `Mention: ${customMetaLine}`,
      customDetails && `Détails: ${customDetails}`,
      monogram && `Monogramme: ${monogram}`,
      item.category === 'logo' && logoShape !== 'auto'
        ? `Forme: ${logoShape}`
        : '',
      `Palette: ${paletteLabel}`,
      lightSurface ? 'Fond clair' : '',
      extraBriefNotes && `Notes: ${extraBriefNotes}`,
    ]
      .filter(Boolean)
      .join(' | ');

    onAddToCart(item, customSummary);
    navigate({ name: 'paiement' });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 md:py-14 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() =>
            navigate({ name: 'collection', category: item.category })
          }
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#16120E]/75 hover:text-[#16120E] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à la collection
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onToggleFavorite(item.id)}
            className={`px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              isFav
                ? 'bg-[#B84A27] text-white border-[#B84A27]'
                : 'border-[#16120E]/20 text-[#16120E] hover:bg-[#F2ECE0]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
            {isFav ? 'Enregistré en favori' : 'Ajouter aux favoris'}
          </button>

          <button
            onClick={() => setFullscreen(true)}
            className="px-3.5 py-2 rounded-lg border border-[#16120E]/20 text-xs font-semibold text-[#16120E] hover:bg-[#F2ECE0] flex items-center gap-1.5 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Plein écran
          </button>
        </div>
      </div>

      {/* Studio 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Interactive Preview */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          {item.artworkImageUrl && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F2ECE0]">
                <button
                  type="button"
                  onClick={() => {
                    setPreferMockup(false);
                    setCustomHeadline('');
                    setCustomSubline('');
                    setCustomMetaLine('');
                    setCustomDetails('');
                    setMonogram('');
                    setLogoShape('auto');
                    setLightSurface(false);
                    setSelectedPalette(null);
                  }}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                    !preferMockup &&
                    !customHeadline &&
                    !customSubline &&
                    !selectedPalette &&
                    !lightSurface
                      ? 'bg-white text-[#16120E] shadow-xs'
                      : 'text-[#16120E]/70 hover:text-[#16120E]'
                  }`}
                >
                  Création originale
                </button>
                <button
                  type="button"
                  onClick={() => setPreferMockup(true)}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                    preferMockup ||
                    Boolean(
                      customHeadline ||
                        customSubline ||
                        selectedPalette ||
                        lightSurface
                    )
                      ? 'bg-white text-[#16120E] shadow-xs'
                      : 'text-[#16120E]/70 hover:text-[#16120E]'
                  }`}
                >
                  Maquette interactive
                </button>
              </div>
              <span className="text-[#16120E]/55">
                Tapez vos textes à droite pour personnaliser en direct
              </span>
            </div>
          )}

          <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#16120E]/15 shadow-md">
            <BantuArtworkPreview
              item={item}
              customText={customHeadline}
              customSubtitle={customSubline}
              customMetaLine={customMetaLine}
              customDetails={customDetails}
              monogram={monogram}
              logoShape={logoShape}
              lightSurface={lightSurface}
              paletteOverride={selectedPalette}
              preferInteractiveMockup={preferMockup}
            />
          </div>

          <div className="bg-white border border-[#16120E]/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#16120E]/70">
            <span>
              <strong className="text-[#16120E]">Dimensions :</strong>{' '}
              {item.dimensions}
            </span>
            <span>
              <strong className="text-[#16120E]">Formats livrés :</strong>{' '}
              {item.formats.join(' · ')}
            </span>
            <span>
              <strong className="text-[#16120E]">Délai :</strong>{' '}
              {item.deliveryHours === 0
                ? 'Immédiat'
                : `${item.deliveryHours}h ouvrées`}
            </span>
          </div>
        </div>

        {/* Right: Category-Tailored Interactive Editor Controls */}
        <div className="lg:col-span-5 bg-white border border-[#16120E]/12 rounded-2xl p-6 md:p-8 space-y-6">
          <div className="space-y-2 pb-4 border-b border-[#16120E]/10">
            <p className="text-xs font-mono text-[#C68B2C]">
              {item.code} · Atelier Sur Mesure
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#16120E]">
              {item.title}
            </h1>
            <p className="text-sm text-[#16120E]/70">{item.subtitle}</p>
          </div>

          {/* Palette & Surface Toggle */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#16120E]/80">
                Palette traditionnelle Bantu :
              </span>
              <button
                type="button"
                onClick={() => setLightSurface((v) => !v)}
                className="text-xs font-semibold text-[#C68B2C] hover:underline cursor-pointer"
              >
                {lightSurface ? 'Revenir au fond sombre' : 'Essayer fond clair ivoire'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {BANTU_PALETTES.map((p) => {
                const active =
                  selectedPalette?.primaryColor === p.primaryColor &&
                  selectedPalette?.accentColor === p.accentColor;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setSelectedPalette(p)}
                    className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 text-xs transition-colors cursor-pointer ${
                      active
                        ? 'border-[#C68B2C] bg-[#FAF7F0] font-semibold'
                        : 'border-[#16120E]/12 hover:border-[#16120E]/30'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full shrink-0 border border-black/10"
                      style={{
                        background: `linear-gradient(135deg, ${p.primaryColor} 55%, ${p.accentColor} 55%)`,
                      }}
                    />
                    <span className="truncate">{p.label}</span>
                    {active && (
                      <Check className="w-3.5 h-3.5 ml-auto text-[#C68B2C]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Logo-specific shape & monogram selector */}
          {item.category === 'logo' && (
            <div className="space-y-3 pt-2 border-t border-[#16120E]/10">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                    Monogramme
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={monogram}
                    onChange={(e) => setMonogram(e.target.value.toUpperCase())}
                    placeholder="Ex: MS"
                    className="w-full px-3 py-2 rounded-lg border border-[#16120E]/18 text-sm font-mono uppercase focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                    Géométrie sacrée
                  </label>
                  <select
                    value={logoShape}
                    onChange={(e) =>
                      setLogoShape(e.target.value as LogoShapeVariant)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#16120E]/18 text-xs bg-white focus:outline-none focus:border-[#C68B2C]"
                  >
                    {LOGO_SHAPES.map((sh) => (
                      <option key={sh.id} value={sh.id}>
                        {sh.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Category-Specific Content Fields */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                {fieldLabels.headlineLabel}
              </label>
              <input
                type="text"
                value={customHeadline}
                onChange={(e) => setCustomHeadline(e.target.value)}
                placeholder={fieldLabels.headlinePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                {fieldLabels.sublineLabel}
              </label>
              <input
                type="text"
                value={customSubline}
                onChange={(e) => setCustomSubline(e.target.value)}
                placeholder={fieldLabels.sublinePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                {fieldLabels.metaLabel}
              </label>
              <input
                type="text"
                value={customMetaLine}
                onChange={(e) => setCustomMetaLine(e.target.value)}
                placeholder={fieldLabels.metaPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
              />
            </div>

            {fieldLabels.detailsLabel && (
              <div>
                <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                  {fieldLabels.detailsLabel}
                </label>
                <textarea
                  rows={2}
                  value={customDetails}
                  onChange={(e) => setCustomDetails(e.target.value)}
                  placeholder={fieldLabels.detailsPlaceholder}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#16120E]/18 text-xs focus:outline-none focus:border-[#C68B2C]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#16120E]/80 mb-1">
                Instructions pour le graphiste (optionnel)
              </label>
              <textarea
                rows={2}
                value={extraBriefNotes}
                onChange={(e) => setExtraBriefNotes(e.target.value)}
                placeholder="Précisez vos attentes (icône spécifique, format réseaux sociaux, langue FR/EN...)"
                className="w-full px-3.5 py-2 rounded-lg border border-[#16120E]/18 text-xs focus:outline-none focus:border-[#C68B2C]"
              />
            </div>
          </div>

          {/* Action CTA */}
          <div className="pt-4 border-t border-[#16120E]/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#16120E]/65">Tarif atelier</span>
              <span className="font-mono text-xl font-bold tabular-nums">
                {`${item.priceXaf.toLocaleString('fr-FR')} FCFA`}
              </span>
            </div>

            <button
              onClick={handleOrderNow}
              className="w-full py-3.5 px-4 rounded-xl bg-[#16120E] text-[#FAF7F0] text-sm font-semibold hover:bg-[#C68B2C] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Valider ce brief & Passer au paiement
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {fullscreen && (
        <div
          onClick={() => setFullscreen(false)}
          className="fixed inset-0 z-50 bg-[#16120E]/90 flex items-center justify-center p-6"
        >
          <button
            onClick={() => setFullscreen(false)}
            aria-label="Fermer le plein écran"
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl"
          >
            <BantuArtworkPreview
              item={item}
              customText={customHeadline}
              customSubtitle={customSubline}
              customMetaLine={customMetaLine}
              customDetails={customDetails}
              monogram={monogram}
              logoShape={logoShape}
              lightSurface={lightSurface}
              paletteOverride={selectedPalette}
              preferInteractiveMockup={preferMockup}
            />
          </div>
        </div>
      )}
    </div>
  );
};
