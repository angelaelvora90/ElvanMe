import React from 'react';
import { CatalogItem } from '../data/catalog';

export interface PaletteOverride {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

export interface CustomCvData {
  fullName: string;
  jobTitle: string;
  location: string;
  phone: string;
  email: string;
  summary: string;
  experience1: string;
  experience2: string;
  education: string;
  skills: string;
}

export interface CvExperienceEntry {
  id: string;
  role: string;
  company: string;
  city: string;
  period: string;
  highlights: string;
}

export interface CvEducationEntry {
  id: string;
  degree: string;
  school: string;
  year: string;
  details: string;
}

export interface CvSkillEntry {
  id: string;
  name: string;
  level: 1 | 2 | 3 | 4 | 5;
}

export interface CvLanguageEntry {
  id: string;
  language: string;
  level: string;
}

export type CvLayoutStyle = 'sidebar' | 'editorial' | 'modern';
export type CvFontStyle = 'serif' | 'sans';
export type CvPhotoShape = 'circle' | 'rounded' | 'hidden';

export interface FullCvDocumentData {
  fullName: string;
  jobTitle: string;
  availability: string;
  birthInfo: string;
  nationality: string;
  drivingLicense: string;
  phone: string;
  email: string;
  location: string;
  website: string;
  photoDataUrl: string;
  photoShape: CvPhotoShape;
  summary: string;
  experiences: CvExperienceEntry[];
  educations: CvEducationEntry[];
  skills: CvSkillEntry[];
  languages: CvLanguageEntry[];
  interests: string;
  references: string;
  layoutStyle: CvLayoutStyle;
  fontStyle: CvFontStyle;
}

export const BANTU_PALETTES: Array<{
  label: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}> = [
  {
    label: 'Bamileke Or & Ébène',
    primaryColor: '#16120E',
    secondaryColor: '#F5EFE2',
    accentColor: '#C68B2C',
  },
  {
    label: 'Ndop Indigo Royal',
    primaryColor: '#162844',
    secondaryColor: '#F3F1EA',
    accentColor: '#D4A24E',
  },
  {
    label: 'Savane Terracotta',
    primaryColor: '#3B1E14',
    secondaryColor: '#FAF3E6',
    accentColor: '#C2592B',
  },
  {
    label: 'Littoral Émeraude',
    primaryColor: '#133126',
    secondaryColor: '#F4F1E8',
    accentColor: '#D19A36',
  },
  {
    label: 'Sawa Nacre & Ivoire',
    primaryColor: '#242936',
    secondaryColor: '#FAF8F2',
    accentColor: '#B68634',
  },
];

export function sanitizeImageDataUrl(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export const BantuDivider: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div className={`w-full overflow-hidden py-2 ${className}`} aria-hidden="true">
    <svg
      viewBox="0 0 1200 24"
      className="w-full h-5 text-[#C68B2C]/45"
      preserveAspectRatio="none"
    >
      <defs>
        <pattern
          id="bantu-chevron"
          width="48"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 12 L12 2 L24 12 L12 22 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <path
            d="M24 12 L36 2 L48 12 L36 22 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <line
            x1="28"
            y1="12"
            x2="44"
            y2="12"
            stroke="currentColor"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="1200" height="24" fill="url(#bantu-chevron)" />
    </svg>
  </div>
);

export type LogoShapeVariant = 'auto' | 'diamond' | 'circle' | 'shield' | 'crown';

export const BantuArtworkPreview: React.FC<{
  item: CatalogItem;
  customText?: string;
  customSubtitle?: string;
  customMetaLine?: string;
  customDetails?: string;
  monogram?: string;
  logoShape?: LogoShapeVariant;
  lightSurface?: boolean;
  paletteOverride?: PaletteOverride | null;
  cvPreview?: Partial<CustomCvData>;
  compact?: boolean;
  preferInteractiveMockup?: boolean;
}> = ({
  item,
  customText,
  customSubtitle,
  customMetaLine,
  customDetails,
  monogram,
  logoShape = 'auto',
  lightSurface = false,
  paletteOverride,
  cvPreview,
  compact = false,
  preferInteractiveMockup = false,
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [item.id, item.artworkImageUrl]);

  const hasUserCustomization = Boolean(
    customText?.trim() ||
      customSubtitle?.trim() ||
      customMetaLine?.trim() ||
      customDetails?.trim() ||
      monogram?.trim() ||
      paletteOverride ||
      lightSurface ||
      logoShape !== 'auto'
  );

  const showUploadedArtwork =
    Boolean(item.artworkImageUrl) &&
    !imgFailed &&
    !preferInteractiveMockup &&
    !hasUserCustomization;

  const headline = customText?.trim() || item.title;
  const subline = customSubtitle?.trim() || item.clientSector;
  const basePrimary = paletteOverride?.primaryColor || item.primaryColor;
  const baseSecondary = paletteOverride?.secondaryColor || item.secondaryColor;
  const accent = paletteOverride?.accentColor || item.accentColor;

  const primary = lightSurface ? baseSecondary : basePrimary;
  const secondary = lightSurface ? basePrimary : baseSecondary;

  const patternId = `bantu-pat-${item.id}-${compact ? 'c' : 'f'}`;
  const variant = item.patternVariant;

  const monoText = (monogram?.trim() || headline.slice(0, 2)).toUpperCase().slice(0, 3);
  const resolvedLogoShape =
    logoShape === 'auto'
      ? variant % 4 === 0
        ? 'diamond'
        : variant % 4 === 1
          ? 'circle'
          : variant % 4 === 2
            ? 'shield'
            : 'crown'
      : logoShape;

  if (showUploadedArtwork && item.artworkImageUrl) {
    return (
      <div
        className="relative w-full h-full overflow-hidden select-none flex flex-col justify-end"
        style={{ backgroundColor: primary }}
      >
        <img
          src={item.artworkImageUrl}
          alt={`${item.title} · ${item.code}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 w-full h-full transition-transform duration-300 ${
            compact
              ? 'object-cover group-hover:scale-[1.03]'
              : 'object-contain p-3 bg-[#16120E]'
          }`}
        />
        <div className="relative z-10 bg-gradient-to-t from-[#16120E]/85 via-[#16120E]/35 to-transparent px-4 pt-8 pb-3 flex items-center justify-between text-[11px] text-[#FAF7F0]">
          <span className="font-mono text-[#D4A24E]">{item.code}</span>
          <span className="font-mono tabular-nums">
            {item.priceXaf === 0
              ? 'GRATUIT'
              : `${item.priceXaf.toLocaleString('fr-FR')} FCFA`}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none flex flex-col justify-between transition-colors duration-200"
      style={{
        backgroundColor: primary,
        color: secondary,
      }}
    >
      <svg
        viewBox="0 0 400 300"
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id={patternId}
            width={40 + variant * 4}
            height={40 + variant * 4}
            patternUnits="userSpaceOnUse"
          >
            {variant % 3 === 0 && (
              <>
                <polygon
                  points="20,2 38,20 20,38 2,20"
                  fill="none"
                  stroke={accent}
                  strokeWidth="1.2"
                />
                <circle cx="20" cy="20" r="3" fill={accent} />
              </>
            )}
            {variant % 3 === 1 && (
              <>
                <path
                  d="M0 20 L20 0 L40 20 M0 40 L20 20 L40 40"
                  fill="none"
                  stroke={accent}
                  strokeWidth="1.2"
                />
                <rect x="17" y="17" width="6" height="6" fill={accent} />
              </>
            )}
            {variant % 3 === 2 && (
              <>
                <rect
                  x="4"
                  y="4"
                  width="32"
                  height="32"
                  fill="none"
                  stroke={accent}
                  strokeWidth="1"
                />
                <line
                  x1="4"
                  y1="4"
                  x2="36"
                  y2="36"
                  stroke={accent}
                  strokeWidth="1"
                />
                <line
                  x1="36"
                  y1="4"
                  x2="4"
                  y2="36"
                  stroke={accent}
                  strokeWidth="1"
                />
              </>
            )}
          </pattern>
        </defs>
        <rect width="400" height="300" fill={`url(#${patternId})`} />
      </svg>

      {/* Top carved border strip */}
      <div
        className="relative z-10 flex items-center justify-between px-4 pt-3 text-[11px] font-mono tracking-wider opacity-85"
        style={{ color: accent }}
      >
        <span>{item.code}</span>
        <span>{item.motifStyle}</span>
      </div>

      {/* Category-specific authentic visual composition */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-2">
        {item.category === 'logo' && (
          <div className="flex flex-col items-center text-center gap-3">
            <svg
              viewBox="0 0 120 120"
              className={compact ? 'w-20 h-20' : 'w-32 h-32'}
            >
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke={accent}
                strokeWidth="2"
              />
              {resolvedLogoShape === 'diamond' && (
                <polygon
                  points="60,14 102,60 60,106 18,60"
                  fill="none"
                  stroke={secondary}
                  strokeWidth="2"
                />
              )}
              {resolvedLogoShape === 'circle' && (
                <rect
                  x="26"
                  y="26"
                  width="68"
                  height="68"
                  transform="rotate(45 60 60)"
                  fill="none"
                  stroke={secondary}
                  strokeWidth="2"
                />
              )}
              {resolvedLogoShape === 'shield' && (
                <path
                  d="M28 24 H92 V62 C92 86 60 104 60 104 C60 104 28 86 28 62 Z"
                  fill="none"
                  stroke={secondary}
                  strokeWidth="2"
                />
              )}
              {resolvedLogoShape === 'crown' && (
                <path
                  d="M24 84 L32 34 L48 56 L60 26 L72 56 L88 34 L96 84 Z"
                  fill="none"
                  stroke={secondary}
                  strokeWidth="2"
                />
              )}
              <circle
                cx="60"
                cy="60"
                r={16 + (variant % 3) * 2}
                fill={accent}
                fillOpacity="0.22"
                stroke={accent}
                strokeWidth="1.5"
              />
              <text
                x="60"
                y="65"
                textAnchor="middle"
                fill={secondary}
                fontSize={monoText.length > 2 ? '13' : '16'}
                fontFamily="Cormorant Garamond, serif"
                fontWeight="700"
              >
                {monoText}
              </text>
            </svg>
            <div>
              <div className="font-display text-xl sm:text-2xl font-semibold tracking-wide leading-tight max-w-[260px] truncate">
                {headline}
              </div>
              {!compact && (
                <>
                  <div
                    className="text-[11px] uppercase tracking-widest mt-1"
                    style={{ color: accent }}
                  >
                    {subline}
                  </div>
                  {customMetaLine?.trim() && (
                    <div className="text-[11px] opacity-75 mt-1 truncate max-w-[260px]">
                      {customMetaLine}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {item.category === 'banniere' && (
          <div
            className="w-full rounded-lg border p-4 sm:p-5 flex items-center justify-between gap-4"
            style={{
              borderColor: `${accent}66`,
              backgroundColor: lightSurface
                ? 'rgba(22,18,14,0.04)'
                : 'rgba(255,255,255,0.06)',
            }}
          >
            <div className="min-w-0 space-y-1">
              <div
                className="text-[10px] font-mono uppercase tracking-widest"
                style={{ color: accent }}
              >
                {subline}
              </div>
              <div className="font-display text-xl sm:text-2xl font-semibold leading-tight truncate">
                {headline}
              </div>
              <div className="text-[11px] opacity-80 truncate">
                {customDetails?.trim() || item.dimensions}
              </div>
              {!compact && customMetaLine?.trim() && (
                <div
                  className="inline-block mt-1.5 px-3 py-1 rounded text-[10px] font-semibold"
                  style={{ backgroundColor: accent, color: '#16120E' }}
                >
                  {customMetaLine}
                </div>
              )}
            </div>
            <div
              className="w-12 h-12 rounded-full shrink-0 flex items-center justify-center border"
              style={{ borderColor: accent, color: accent }}
            >
              <span className="font-display font-bold text-sm">
                #{item.indexNumber}
              </span>
            </div>
          </div>
        )}

        {item.category === 'flyers' && (
          <div
            className={`${
              compact ? 'w-44 p-3.5' : 'w-64 p-5'
            } rounded-lg border text-center space-y-2 shadow-md`}
            style={{
              backgroundColor: secondary,
              color: primary,
              borderColor: accent,
            }}
          >
            <div
              className="h-1.5 w-full rounded-full"
              style={{ backgroundColor: accent }}
            />
            <p className="text-[9px] font-mono uppercase tracking-wider opacity-70 truncate">
              {subline}
            </p>
            <p
              className={`font-display font-bold leading-snug line-clamp-2 ${
                compact ? 'text-base' : 'text-xl'
              }`}
            >
              {headline}
            </p>
            {!compact && customMetaLine?.trim() && (
              <p className="text-[11px] font-semibold opacity-85 truncate">
                {customMetaLine}
              </p>
            )}
            {!compact && customDetails?.trim() && (
              <p className="text-[10px] opacity-75 line-clamp-2 leading-relaxed">
                {customDetails}
              </p>
            )}
            <div
              className="py-1 px-2 text-[9px] font-semibold uppercase tracking-wider rounded"
              style={{ backgroundColor: primary, color: secondary }}
            >
              {customMetaLine?.trim() && compact
                ? customMetaLine
                : 'Édition NTACE'}
            </div>
          </div>
        )}

        {item.category === 'cv_gratuit' && (
          <div
            className={`${
              compact ? 'w-44' : 'w-64'
            } rounded border p-3.5 space-y-2 shadow-sm text-left`}
            style={{
              backgroundColor: '#FFFDF8',
              color: '#16120E',
              borderColor: `${accent}99`,
            }}
          >
            <div className="flex items-center justify-between border-b border-[#16120E]/15 pb-1.5">
              <div className="min-w-0 pr-2">
                <div className="font-display text-xs font-bold leading-tight truncate">
                  {cvPreview?.fullName?.trim() || headline}
                </div>
                <div className="text-[9px] opacity-65 truncate">
                  {cvPreview?.jobTitle?.trim() || subline}
                </div>
              </div>
              <div
                className="w-5 h-5 rounded-full shrink-0"
                style={{ backgroundColor: accent }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div
                className="col-span-1 h-16 rounded-sm opacity-20"
                style={{ backgroundColor: primary }}
              />
              <div className="col-span-2 space-y-1.5">
                <div className="h-1.5 w-full bg-[#16120E]/20 rounded" />
                <div className="h-1.5 w-4/5 bg-[#16120E]/15 rounded" />
                <div className="h-1.5 w-3/4 bg-[#16120E]/15 rounded" />
                <div
                  className="h-1.5 w-1/2 rounded"
                  style={{ backgroundColor: accent }}
                />
              </div>
            </div>
          </div>
        )}

        {(item.category === 'carte_voeux' ||
          item.category === 'carte_invitation') && (
          <div
            className={`${
              compact ? 'w-52 p-4' : 'w-72 p-6'
            } rounded-lg border-2 text-center space-y-2.5`}
            style={{
              borderColor: accent,
              backgroundColor: lightSurface
                ? 'rgba(22,18,14,0.03)'
                : 'rgba(255,255,255,0.05)',
            }}
          >
            <div
              className="text-[9px] font-mono uppercase tracking-[0.2em]"
              style={{ color: accent }}
            >
              {customMetaLine?.trim() ||
                (item.category === 'carte_voeux'
                  ? 'Vœux Royaux'
                  : 'Invitation Officielle')}
            </div>
            <div
              className={`font-display italic font-semibold leading-tight ${
                compact ? 'text-lg' : 'text-2xl'
              }`}
            >
              {headline}
            </div>
            {!compact && customDetails?.trim() && (
              <p className="text-[11px] opacity-85 leading-relaxed line-clamp-3">
                {customDetails}
              </p>
            )}
            <div className="pt-1 flex items-center justify-center gap-2 opacity-75 text-[10px]">
              <span>◆</span>
              <span className="truncate max-w-[160px]">{subline}</span>
              <span>◆</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom editorial bar */}
      <div className="relative z-10 px-4 pb-3 flex items-center justify-between text-[11px] opacity-85">
        <span className="truncate max-w-[160px]">{subline}</span>
        <span className="font-mono tabular-nums" style={{ color: accent }}>
          {item.priceXaf === 0
            ? 'GRATUIT'
            : `${item.priceXaf.toLocaleString('fr-FR')} FCFA`}
        </span>
      </div>
    </div>
  );
};

function escapeHtml(raw: string): string {
  return raw.replace(/[<>&"']/g, (ch) => {
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === '&') return '&amp;';
    if (ch === '"') return '&quot;';
    return '&#39;';
  });
}

export function downloadFullCvHtml(
  item: CatalogItem,
  cv: FullCvDocumentData,
  palette?: PaletteOverride | null
) {
  const primary = palette?.primaryColor || item.primaryColor;
  const accent = palette?.accentColor || item.accentColor;
  const secondary = palette?.secondaryColor || item.secondaryColor;

  const safeName = escapeHtml(cv.fullName.trim() || 'Votre Nom Complet');
  const safeRole = escapeHtml(cv.jobTitle.trim() || item.clientSector);
  const safeAvail = escapeHtml(cv.availability.trim());
  const safeLoc = escapeHtml(cv.location.trim() || 'Douala / Yaoundé, Cameroun');
  const safePhone = escapeHtml(cv.phone.trim() || '+237 6XX XX XX XX');
  const safeEmail = escapeHtml(cv.email.trim() || 'contact@exemple.cm');
  const safeWeb = escapeHtml(cv.website.trim());
  const safeBirth = escapeHtml(cv.birthInfo.trim());
  const safeNat = escapeHtml(cv.nationality.trim());
  const safeLicense = escapeHtml(cv.drivingLicense.trim());
  const safeSummary = escapeHtml(
    cv.summary.trim() ||
      `Professionnel(le) engagé(e) alliant rigueur et excellence opérationnelle.`
  );
  const safeInterests = escapeHtml(cv.interests.trim());
  const safeRefs = escapeHtml(cv.references.trim());
  const safePhoto =
    cv.photoShape !== 'hidden' ? sanitizeImageDataUrl(cv.photoDataUrl) : '';

  const fontStack =
    cv.fontStyle === 'serif'
      ? `'Cormorant Garamond', Georgia, serif`
      : `'Plus Jakarta Sans', system-ui, sans-serif`;

  const expHtml = cv.experiences
    .filter((e) => e.role.trim() || e.company.trim())
    .map((e) => {
      const bullets = e.highlights
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => `<li>${escapeHtml(line.replace(/^[•\-*]\s*/, ''))}</li>`)
        .join('');
      return `
        <div class="entry">
          <div class="entry-head">
            <strong>${escapeHtml(e.role || 'Poste')}</strong>
            <span class="period">${escapeHtml(e.period)}</span>
          </div>
          <div class="org">${escapeHtml(e.company)}${e.city.trim() ? ` · ${escapeHtml(e.city)}` : ''}</div>
          ${bullets ? `<ul>${bullets}</ul>` : ''}
        </div>
      `;
    })
    .join('');

  const eduHtml = cv.educations
    .filter((ed) => ed.degree.trim() || ed.school.trim())
    .map(
      (ed) => `
      <div class="entry">
        <div class="entry-head">
          <strong>${escapeHtml(ed.degree || 'Diplôme')}</strong>
          <span class="period">${escapeHtml(ed.year)}</span>
        </div>
        <div class="org">${escapeHtml(ed.school)}</div>
        ${ed.details.trim() ? `<p class="muted">${escapeHtml(ed.details)}</p>` : ''}
      </div>
    `
    )
    .join('');

  const skillsHtml = cv.skills
    .filter((s) => s.name.trim())
    .map((s) => {
      const pct = Math.min(100, Math.max(20, s.level * 20));
      return `
        <div class="skill-row">
          <div class="skill-label"><span>${escapeHtml(s.name)}</span><span>${s.level}/5</span></div>
          <div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    })
    .join('');

  const langHtml = cv.languages
    .filter((l) => l.language.trim())
    .map(
      (l) =>
        `<li><strong>${escapeHtml(l.language)}</strong> — ${escapeHtml(l.level)}</li>`
    )
    .join('');

  const photoHtml = safePhoto
    ? `<img src="${safePhoto}" alt="Portrait de ${safeName}" class="avatar ${cv.photoShape === 'circle' ? 'avatar-circle' : 'avatar-rounded'}" />`
    : '';

  const personalBits = [safeBirth, safeNat, safeLicense]
    .filter(Boolean)
    .map((b) => `<li>${b}</li>`)
    .join('');

  const sidebarContent = `
    <div class="aside-inner">
      ${photoHtml}
      <div class="block">
        <h2>Coordonnées</h2>
        <ul class="info-list">
          <li>${safePhone}</li>
          <li>${safeEmail}</li>
          <li>${safeLoc}</li>
          ${safeWeb ? `<li>${safeWeb}</li>` : ''}
        </ul>
      </div>
      ${personalBits ? `<div class="block"><h2>Informations</h2><ul class="info-list">${personalBits}</ul></div>` : ''}
      ${skillsHtml ? `<div class="block"><h2>Compétences</h2>${skillsHtml}</div>` : ''}
      ${langHtml ? `<div class="block"><h2>Langues</h2><ul class="info-list">${langHtml}</ul></div>` : ''}
      ${safeInterests ? `<div class="block"><h2>Centres d'intérêt</h2><p>${safeInterests}</p></div>` : ''}
    </div>
  `;

  const mainContent = `
    <div class="main-inner">
      <header class="cv-header">
        <div>
          <h1>${safeName}</h1>
          <div class="role">${safeRole}</div>
          ${safeAvail ? `<div class="avail">${safeAvail}</div>` : ''}
        </div>
      </header>
      <section class="block">
        <h2>Profil Professionnel</h2>
        <p>${safeSummary}</p>
      </section>
      ${expHtml ? `<section class="block"><h2>Expériences Professionnelles</h2>${expHtml}</section>` : ''}
      ${eduHtml ? `<section class="block"><h2>Formations & Diplômes</h2>${eduHtml}</section>` : ''}
      ${safeRefs ? `<section class="block"><h2>Références</h2><p>${safeRefs}</p></section>` : ''}
    </div>
  `;

  const isSidebar = cv.layoutStyle === 'sidebar';

  const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>CV ${safeName} — Modèle ${escapeHtml(item.code)} · NTACE</title>
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; background: #ede7da; font-family: ${fontStack}; color: #16120E; }
    .sheet {
      width: 210mm; min-height: 297mm; margin: 0 auto; background: #ffffff;
      border-top: 6px solid ${accent}; border-bottom: 6px solid ${accent};
      display: ${isSidebar ? 'grid' : 'block'};
      grid-template-columns: ${isSidebar ? '72mm 1fr' : 'none'};
      box-shadow: 0 10px 30px rgba(0,0,0,0.12);
    }
    .aside { background: ${isSidebar ? primary : secondary}; color: ${isSidebar ? '#FAF7F0' : '#16120E'}; padding: 26px 22px; }
    .aside h2 { color: ${accent}; border-bottom: 1px solid rgba(255,255,255,0.2); }
    .main { padding: 30px 32px; }
    .avatar { width: 108px; height: 108px; object-fit: cover; border: 3px solid ${accent}; margin-bottom: 16px; display: block; }
    .avatar-circle { border-radius: 999px; }
    .avatar-rounded { border-radius: 12px; }
    .cv-header { border-bottom: 2px solid ${primary}; padding-bottom: 14px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
    h1 { margin: 0; font-size: 28px; color: ${primary}; line-height: 1.1; }
    .role { color: ${accent}; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; font-size: 12px; margin-top: 6px; }
    .avail { font-size: 11px; color: #5c5346; margin-top: 4px; font-family: system-ui, sans-serif; }
    h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: ${primary}; border-bottom: 1.5px solid ${accent}; padding-bottom: 4px; margin: 0 0 10px 0; font-family: system-ui, sans-serif; }
    .block { margin-bottom: 18px; }
    p, li { font-family: system-ui, -apple-system, sans-serif; font-size: 11.5px; line-height: 1.55; margin: 0 0 5px 0; }
    ul { margin: 5px 0 0 0; padding-left: 16px; }
    .info-list { list-style: none; padding-left: 0; }
    .info-list li { margin-bottom: 6px; word-break: break-word; }
    .entry { margin-bottom: 12px; }
    .entry-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-size: 12.5px; font-family: system-ui, sans-serif; }
    .period { font-size: 10.5px; color: ${accent}; font-weight: 600; white-space: nowrap; }
    .org { font-size: 11px; color: #5c5346; font-weight: 600; margin-top: 2px; font-family: system-ui, sans-serif; }
    .muted { color: #5c5346; margin-top: 3px; }
    .skill-row { margin-bottom: 8px; }
    .skill-label { display: flex; justify-content: space-between; font-size: 11px; font-family: system-ui, sans-serif; margin-bottom: 3px; }
    .bar-bg { height: 5px; background: rgba(255,255,255,0.18); border-radius: 4px; overflow: hidden; }
    .bar-fill { height: 100%; background: ${accent}; }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { box-shadow: none; width: 210mm; min-height: 297mm; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    ${
      isSidebar
        ? `<aside class="aside">${sidebarContent}</aside><main class="main">${mainContent}</main>`
        : `<main class="main">${
            safePhoto
              ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:18px;border-bottom:2px solid ${primary};padding-bottom:16px;margin-bottom:18px;">
                  <div>
                    <h1>${safeName}</h1>
                    <div class="role">${safeRole}</div>
                    ${safeAvail ? `<div class="avail">${safeAvail}</div>` : ''}
                    <div style="font-size:11px;font-family:system-ui,sans-serif;margin-top:8px;color:#443d34;">${safePhone} · ${safeEmail} · ${safeLoc}${safeWeb ? ` · ${safeWeb}` : ''}</div>
                  </div>
                  ${photoHtml}
                 </div>`
              : `<div style="border-bottom:2px solid ${primary};padding-bottom:14px;margin-bottom:18px;">
                  <h1>${safeName}</h1>
                  <div class="role">${safeRole}</div>
                  ${safeAvail ? `<div class="avail">${safeAvail}</div>` : ''}
                  <div style="font-size:11px;font-family:system-ui,sans-serif;margin-top:8px;color:#443d34;">${safePhone} · ${safeEmail} · ${safeLoc}${safeWeb ? ` · ${safeWeb}` : ''}</div>
                 </div>`
          }
          <section class="block"><h2>Profil Professionnel</h2><p>${safeSummary}</p></section>
          ${expHtml ? `<section class="block"><h2>Expériences Professionnelles</h2>${expHtml}</section>` : ''}
          ${eduHtml ? `<section class="block"><h2>Formations & Diplômes</h2>${eduHtml}</section>` : ''}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
            <div>${skillsHtml ? `<section class="block"><h2>Compétences</h2>${skillsHtml.replace(/rgba\(255,255,255,0\.18\)/g, '#e5ded0')}</section>` : ''}</div>
            <div>
              ${langHtml ? `<section class="block"><h2>Langues</h2><ul class="info-list">${langHtml}</ul></section>` : ''}
              ${safeInterests ? `<section class="block"><h2>Centres d'intérêt</h2><p>${safeInterests}</p></section>` : ''}
              ${personalBits ? `<section class="block"><h2>Informations</h2><ul class="info-list">${personalBits}</ul></section>` : ''}
            </div>
          </div>
          ${safeRefs ? `<section class="block"><h2>Références</h2><p>${safeRefs}</p></section>` : ''}
        </main>`
    }
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CV-${item.code}-NTACE.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadFreeCvTemplate(
  item: CatalogItem,
  data: Partial<CustomCvData>,
  palette?: PaletteOverride | null
) {
  const fullData: FullCvDocumentData = {
    fullName: data.fullName || '',
    jobTitle: data.jobTitle || '',
    availability: '',
    birthInfo: '',
    nationality: '',
    drivingLicense: '',
    phone: data.phone || '+237 6XX XX XX XX',
    email: data.email || 'contact@exemple.cm',
    location: data.location || 'Douala / Yaoundé, Cameroun',
    website: '',
    photoDataUrl: '',
    photoShape: 'circle',
    summary: data.summary || '',
    experiences: [
      {
        id: 'exp-1',
        role: data.experience1?.trim() || 'Responsable de Pôle',
        company: 'Entreprise Partenaire',
        city: 'Douala',
        period: '2023 – Présent',
        highlights: 'Pilotage des opérations et coordination des équipes.',
      },
      ...(data.experience2?.trim()
        ? [
            {
              id: 'exp-2',
              role: data.experience2,
              company: 'Cabinet Conseil',
              city: 'Yaoundé',
              period: '2021 – 2023',
              highlights: 'Déploiement de solutions numériques et suivi client.',
            },
          ]
        : []),
    ],
    educations: [
      {
        id: 'edu-1',
        degree: data.education?.trim() || 'Master / Licence Professionnelle',
        school: 'Université de Douala / Yaoundé',
        year: '2020 – 2024',
        details: '',
      },
    ],
    skills: (
      data.skills?.trim() ||
      'Leadership, Gestion de projet, Stratégie digitale, Bilingue FR / EN'
    )
      .split(',')
      .map((name, i) => ({
        id: `sk-${i}`,
        name: name.trim(),
        level: 4 as const,
      }))
      .filter((s) => s.name),
    languages: [
      { id: 'lg-1', language: 'Français', level: 'Courant / Natif' },
      { id: 'lg-2', language: 'Anglais', level: 'Professionnel' },
    ],
    interests: '',
    references: 'Disponibles sur demande',
    layoutStyle: 'sidebar',
    fontStyle: 'serif',
  };

  downloadFullCvHtml(item, fullData, palette);
}
