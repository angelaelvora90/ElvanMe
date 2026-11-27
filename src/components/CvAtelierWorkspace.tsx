import {
  Briefcase,
  Check,
  Download,
  FileText,
  GraduationCap,
  Heart,
  ImagePlus,
  Layers,
  Maximize2,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CATALOG_ITEMS,
  CatalogItem,
} from '../data/catalog';
import {
  BANTU_PALETTES,
  CvEducationEntry,
  CvExperienceEntry,
  CvFontStyle,
  CvLanguageEntry,
  CvLayoutStyle,
  CvPhotoShape,
  CvSkillEntry,
  downloadFullCvHtml,
  FullCvDocumentData,
  PaletteOverride,
  sanitizeImageDataUrl,
} from './BantuMotifs';

const STORAGE_KEY = 'ntace_cv_atelier_draft_v1';

const DEFAULT_EMPTY_CV: FullCvDocumentData = {
  fullName: '',
  jobTitle: '',
  availability: '',
  birthInfo: '',
  nationality: '',
  drivingLicense: '',
  phone: '',
  email: '',
  location: '',
  website: '',
  photoDataUrl: '',
  photoShape: 'circle',
  summary: '',
  experiences: [
    {
      id: 'exp-init-1',
      role: '',
      company: '',
      city: '',
      period: '',
      highlights: '',
    },
  ],
  educations: [
    {
      id: 'edu-init-1',
      degree: '',
      school: '',
      year: '',
      details: '',
    },
  ],
  skills: [
    { id: 'sk-init-1', name: 'Gestion de projet', level: 4 },
    { id: 'sk-init-2', name: 'Communication client', level: 5 },
  ],
  languages: [
    { id: 'lg-init-1', language: 'Français', level: 'Langue maternelle / C2' },
    { id: 'lg-init-2', language: 'Anglais', level: 'Professionnel / B2' },
  ],
  interests: '',
  references: 'Disponibles sur demande',
  layoutStyle: 'sidebar',
  fontStyle: 'serif',
};

const SAMPLE_CV_DATA: FullCvDocumentData = {
  fullName: 'Jean-Paul Mbarga Fotso',
  jobTitle: 'Chef de Projet Digital & Stratégie Commerciale',
  availability: 'Disponible immédiatement · Douala & Mobilité internationale',
  birthInfo: 'Né le 14 mai 1995',
  nationality: 'Camerounaise',
  drivingLicense: 'Permis B',
  phone: '+237 6 94 28 15 40',
  email: 'jp.mbarga@exemple.cm',
  location: 'Bonapriso, Douala · Cameroun',
  website: 'linkedin.com/in/jpmbarga',
  photoDataUrl: '',
  photoShape: 'circle',
  summary:
    'Chef de projet fort de 6 années d’expérience dans le déploiement de solutions numériques et le développement commercial en Afrique Centrale. Habitué à piloter des équipes pluridisciplinaires et à transformer des objectifs stratégiques en résultats mesurables.',
  experiences: [
    {
      id: 'sample-exp-1',
      role: 'Responsable Projets Digitaux',
      company: 'Atelier Sawa Digital',
      city: 'Douala',
      period: '2023 – Présent',
      highlights:
        'Pilotage de 18 lancements de marques et plateformes e-commerce\nHausse de +42 % du taux de rétention client via le suivi temps réel\nCoordination d’une équipe de 7 designers et développeurs',
    },
    {
      id: 'sample-exp-2',
      role: 'Chargé de Développement Commercial',
      company: 'Groupe Émeraude Services',
      city: 'Yaoundé',
      period: '2020 – 2023',
      highlights:
        'Prospection B2B auprès de 45 PME et institutions publiques\nNégociation de partenariats Mobile Money et campagnes terrain',
    },
  ],
  educations: [
    {
      id: 'sample-edu-1',
      degree: 'Master en Management des Systèmes d’Information',
      school: 'ESSEC · Université de Douala',
      year: '2018 – 2020',
      details: 'Mention Bien · Mémoire sur le commerce digital au Cameroun',
    },
    {
      id: 'sample-edu-2',
      degree: 'Licence Professionnelle Marketing & Commerce',
      school: 'Université de Yaoundé II (Soa)',
      year: '2015 – 2018',
      details: 'Major de promotion',
    },
  ],
  skills: [
    { id: 'sample-sk-1', name: 'Gestion de projet Agile', level: 5 },
    { id: 'sample-sk-2', name: 'Stratégie commerciale B2B', level: 5 },
    { id: 'sample-sk-3', name: 'Suite Office & Google Workspace', level: 5 },
    { id: 'sample-sk-4', name: 'Analyse KPI & CRM', level: 4 },
    { id: 'sample-sk-5', name: 'Négociation & Prise de parole', level: 4 },
  ],
  languages: [
    { id: 'sample-lg-1', language: 'Français', level: 'Natif / Bilingue' },
    { id: 'sample-lg-2', language: 'Anglais', level: 'Courant (C1)' },
    { id: 'sample-lg-3', language: 'Ewondo / Duala', level: 'Courant' },
  ],
  interests: 'Arts graphiques Bantu, entrepreneuriat jeune, lecture économique, football',
  references: 'Mme Clarisse Ndiaye · Directrice Générale, Sawa Botanique (+237 6XX XX XX XX)',
  layoutStyle: 'sidebar',
  fontStyle: 'serif',
};

type CvEditorTab =
  | 'identite'
  | 'profil'
  | 'experiences'
  | 'formations'
  | 'competences'
  | 'style';

interface CvAtelierWorkspaceProps {
  initialItem: CatalogItem;
  favoriteIds: string[];
  onToggleFavorite: (itemId: string) => void;
  onSaveToOrders: (item: CatalogItem, summaryLabel: string) => void;
}

export const CvAtelierWorkspace: React.FC<CvAtelierWorkspaceProps> = ({
  initialItem,
  favoriteIds,
  onToggleFavorite,
  onSaveToOrders,
}) => {
  const cvCatalogItems = useMemo(
    () => CATALOG_ITEMS.filter((c) => c.category === 'cv_gratuit'),
    []
  );

  const [selectedModel, setSelectedModel] = useState<CatalogItem>(initialItem);
  const [selectedPalette, setSelectedPalette] =
    useState<PaletteOverride | null>(null);
  const [activeTab, setActiveTab] = useState<CvEditorTab>('identite');
  const [fullscreen, setFullscreen] = useState(false);
  const [savedOrderNotice, setSavedOrderNotice] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cv, setCv] = useState<FullCvDocumentData>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<FullCvDocumentData>;
        return {
          ...DEFAULT_EMPTY_CV,
          ...parsed,
          photoDataUrl: sanitizeImageDataUrl(parsed.photoDataUrl || ''),
          experiences:
            Array.isArray(parsed.experiences) && parsed.experiences.length > 0
              ? parsed.experiences
              : DEFAULT_EMPTY_CV.experiences,
          educations:
            Array.isArray(parsed.educations) && parsed.educations.length > 0
              ? parsed.educations
              : DEFAULT_EMPTY_CV.educations,
          skills:
            Array.isArray(parsed.skills) && parsed.skills.length > 0
              ? parsed.skills
              : DEFAULT_EMPTY_CV.skills,
          languages:
            Array.isArray(parsed.languages) && parsed.languages.length > 0
              ? parsed.languages
              : DEFAULT_EMPTY_CV.languages,
        };
      }
    } catch {
      // Fallback safely if localStorage is unavailable
    }
    return SAMPLE_CV_DATA;
  });

  useEffect(() => {
    setSelectedModel(initialItem);
  }, [initialItem]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [cv]);

  const primary = selectedPalette?.primaryColor || selectedModel.primaryColor;
  const secondary =
    selectedPalette?.secondaryColor || selectedModel.secondaryColor;
  const accent = selectedPalette?.accentColor || selectedModel.accentColor;

  const isFav = favoriteIds.includes(selectedModel.id);

  // Completeness indicator (factual count of completed sections)
  const completedSections = useMemo(() => {
    let count = 0;
    if (cv.fullName.trim() && cv.jobTitle.trim()) count++;
    if (cv.phone.trim() || cv.email.trim()) count++;
    if (cv.summary.trim()) count++;
    if (cv.experiences.some((e) => e.role.trim() || e.company.trim())) count++;
    if (cv.educations.some((ed) => ed.degree.trim() || ed.school.trim())) count++;
    if (cv.skills.some((s) => s.name.trim())) count++;
    return count;
  }, [cv]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPhotoError('Format accepté uniquement : JPG, PNG ou WebP.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('La photo ne doit pas dépasser 2 Mo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const clean = sanitizeImageDataUrl(result);
      if (!clean) {
        setPhotoError('Image invalide. Veuillez choisir une autre photo.');
        return;
      }
      setCv((prev) => ({
        ...prev,
        photoDataUrl: clean,
        photoShape: prev.photoShape === 'hidden' ? 'circle' : prev.photoShape,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handlePrintPdf = () => {
    document.body.classList.add('printing-cv');
    const cleanup = () => {
      document.body.classList.remove('printing-cv');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    // Fallback cleanup in case afterprint doesn't fire in embedded iframes
    setTimeout(() => document.body.classList.remove('printing-cv'), 1500);
  };

  const updateExp = (
    id: string,
    field: keyof CvExperienceEntry,
    value: string
  ) => {
    setCv((prev) => ({
      ...prev,
      experiences: prev.experiences.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const updateEdu = (
    id: string,
    field: keyof CvEducationEntry,
    value: string
  ) => {
    setCv((prev) => ({
      ...prev,
      educations: prev.educations.map((ed) =>
        ed.id === id ? { ...ed, [field]: value } : ed
      ),
    }));
  };

  const updateSkill = (
    id: string,
    patch: Partial<Pick<CvSkillEntry, 'name' | 'level'>>
  ) => {
    setCv((prev) => ({
      ...prev,
      skills: prev.skills.map((sk) => (sk.id === id ? { ...sk, ...patch } : sk)),
    }));
  };

  const updateLang = (
    id: string,
    patch: Partial<Pick<CvLanguageEntry, 'language' | 'level'>>
  ) => {
    setCv((prev) => ({
      ...prev,
      languages: prev.languages.map((lg) =>
        lg.id === id ? { ...lg, ...patch } : lg
      ),
    }));
  };

  const safePhoto =
    cv.photoShape !== 'hidden' ? sanitizeImageDataUrl(cv.photoDataUrl) : '';

  const tabs: Array<{
    id: CvEditorTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'identite', label: 'Identité & Photo', icon: <User className="w-3.5 h-3.5" /> },
    { id: 'profil', label: 'Contact & Profil', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'experiences', label: 'Expériences', icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'formations', label: 'Formations', icon: <GraduationCap className="w-3.5 h-3.5" /> },
    { id: 'competences', label: 'Compétences', icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'style', label: 'Modèle & Style', icon: <Layers className="w-3.5 h-3.5" /> },
  ];

  // Shared live A4 sheet renderer (used both in left column & fullscreen modal)
  const renderA4Sheet = (isPrintTarget: boolean) => {
    const isSidebar = cv.layoutStyle === 'sidebar';
    const isModern = cv.layoutStyle === 'modern';
    const fontFamilyClass =
      cv.fontStyle === 'serif' ? 'font-display' : 'font-sans';

    const visibleExperiences = cv.experiences.filter(
      (e) => e.role.trim() || e.company.trim() || e.highlights.trim()
    );
    const visibleEducations = cv.educations.filter(
      (ed) => ed.degree.trim() || ed.school.trim()
    );
    const visibleSkills = cv.skills.filter((s) => s.name.trim());
    const visibleLanguages = cv.languages.filter((l) => l.language.trim());

    const personalBits = [
      cv.birthInfo.trim(),
      cv.nationality.trim(),
      cv.drivingLicense.trim(),
    ].filter(Boolean);

    return (
      <div
        id={isPrintTarget ? 'cv-print-root' : undefined}
        className="w-full aspect-[210/297] bg-white text-[#16120E] shadow-lg overflow-hidden flex flex-col justify-between"
        style={{
          borderTop: `6px solid ${accent}`,
          borderBottom: `6px solid ${accent}`,
        }}
      >
        {isSidebar ? (
          <div className="flex-1 grid grid-cols-12 h-full">
            {/* Sidebar Column */}
            <aside
              className="col-span-4 p-4 sm:p-5 flex flex-col gap-4 text-[10px] sm:text-[11px]"
              style={{ backgroundColor: primary, color: '#FAF7F0' }}
            >
              {safePhoto ? (
                <img
                  src={safePhoto}
                  alt={cv.fullName || 'Photo de profil'}
                  className={`w-20 h-20 sm:w-24 sm:h-24 object-cover mx-auto border-2 ${
                    cv.photoShape === 'circle' ? 'rounded-full' : 'rounded-xl'
                  }`}
                  style={{ borderColor: accent }}
                />
              ) : (
                cv.photoShape !== 'hidden' && (
                  <div
                    className={`w-16 h-16 sm:w-20 sm:h-20 mx-auto border flex items-center justify-center font-display text-xl font-bold ${
                      cv.photoShape === 'circle' ? 'rounded-full' : 'rounded-xl'
                    }`}
                    style={{
                      borderColor: accent,
                      color: accent,
                      backgroundColor: 'rgba(255,255,255,0.06)',
                    }}
                  >
                    {(cv.fullName.trim() || 'NN')
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                )
              )}

              <div className="space-y-1.5">
                <h4
                  className="text-[9px] font-mono uppercase tracking-[0.15em] pb-1 border-b border-white/20"
                  style={{ color: accent }}
                >
                  Coordonnées
                </h4>
                <p className="leading-snug break-all">
                  {cv.phone.trim() || '+237 6XX XX XX XX'}
                </p>
                <p className="leading-snug break-all">
                  {cv.email.trim() || 'contact@exemple.cm'}
                </p>
                <p className="leading-snug">
                  {cv.location.trim() || 'Douala, Cameroun'}
                </p>
                {cv.website.trim() && (
                  <p className="leading-snug break-all opacity-85">
                    {cv.website}
                  </p>
                )}
              </div>

              {personalBits.length > 0 && (
                <div className="space-y-1">
                  <h4
                    className="text-[9px] font-mono uppercase tracking-[0.15em] pb-1 border-b border-white/20"
                    style={{ color: accent }}
                  >
                    État Civil
                  </h4>
                  {personalBits.map((b, i) => (
                    <p key={i} className="leading-snug opacity-90">
                      {b}
                    </p>
                  ))}
                </div>
              )}

              {visibleSkills.length > 0 && (
                <div className="space-y-1.5">
                  <h4
                    className="text-[9px] font-mono uppercase tracking-[0.15em] pb-1 border-b border-white/20"
                    style={{ color: accent }}
                  >
                    Compétences
                  </h4>
                  <div className="space-y-1.5">
                    {visibleSkills.map((sk) => (
                      <div key={sk.id} className="space-y-0.5">
                        <div className="flex justify-between gap-1 text-[9.5px]">
                          <span className="truncate">{sk.name}</span>
                        </div>
                        <div className="h-1 rounded-full bg-white/15 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${sk.level * 20}%`,
                              backgroundColor: accent,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {visibleLanguages.length > 0 && (
                <div className="space-y-1">
                  <h4
                    className="text-[9px] font-mono uppercase tracking-[0.15em] pb-1 border-b border-white/20"
                    style={{ color: accent }}
                  >
                    Langues
                  </h4>
                  {visibleLanguages.map((lg) => (
                    <p key={lg.id} className="text-[9.5px] leading-snug">
                      <span className="font-semibold">{lg.language}</span>
                      {lg.level ? ` · ${lg.level}` : ''}
                    </p>
                  ))}
                </div>
              )}

              {cv.interests.trim() && (
                <div className="space-y-1 mt-auto">
                  <h4
                    className="text-[9px] font-mono uppercase tracking-[0.15em] pb-1 border-b border-white/20"
                    style={{ color: accent }}
                  >
                    Centres d’intérêt
                  </h4>
                  <p className="text-[9.5px] leading-snug opacity-85">
                    {cv.interests}
                  </p>
                </div>
              )}
            </aside>

            {/* Main Content */}
            <div className="col-span-8 p-5 sm:p-6 flex flex-col gap-4 overflow-hidden">
              <div
                className="pb-3 border-b-2"
                style={{ borderColor: primary }}
              >
                <h2
                  className={`${fontFamilyClass} text-xl sm:text-2xl font-bold leading-tight`}
                  style={{ color: primary }}
                >
                  {cv.fullName.trim() || 'Votre Nom Complet'}
                </h2>
                <p
                  className="text-[10px] sm:text-xs font-bold uppercase tracking-widest mt-1"
                  style={{ color: accent }}
                >
                  {cv.jobTitle.trim() || selectedModel.clientSector}
                </p>
                {cv.availability.trim() && (
                  <p className="text-[9.5px] text-[#16120E]/65 mt-1">
                    {cv.availability}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <h3
                  className="text-[9.5px] font-mono uppercase tracking-[0.15em] pb-0.5 border-b"
                  style={{ color: primary, borderColor: accent }}
                >
                  Profil Professionnel
                </h3>
                <p className="text-[9.5px] sm:text-[10.5px] leading-relaxed text-[#16120E]/85">
                  {cv.summary.trim() ||
                    'Décrivez ici votre parcours, vos forces clés et votre objectif professionnel.'}
                </p>
              </div>

              {visibleExperiences.length > 0 && (
                <div className="space-y-2">
                  <h3
                    className="text-[9.5px] font-mono uppercase tracking-[0.15em] pb-0.5 border-b"
                    style={{ color: primary, borderColor: accent }}
                  >
                    Expériences Professionnelles
                  </h3>
                  <div className="space-y-2.5">
                    {visibleExperiences.map((exp) => {
                      const lines = exp.highlights
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean);
                      return (
                        <div key={exp.id} className="space-y-0.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[10.5px] sm:text-[11px] font-bold text-[#16120E]">
                              {exp.role || 'Intitulé du poste'}
                            </span>
                            <span
                              className="text-[9px] font-mono shrink-0"
                              style={{ color: accent }}
                            >
                              {exp.period}
                            </span>
                          </div>
                          {(exp.company.trim() || exp.city.trim()) && (
                            <p className="text-[9.5px] font-semibold text-[#16120E]/65">
                              {[exp.company, exp.city].filter(Boolean).join(' · ')}
                            </p>
                          )}
                          {lines.length > 0 && (
                            <ul className="list-disc pl-3.5 space-y-0.5 text-[9px] sm:text-[9.5px] text-[#16120E]/80">
                              {lines.map((line, i) => (
                                <li key={i}>
                                  {line.replace(/^[•\-*]\s*/, '')}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {visibleEducations.length > 0 && (
                <div className="space-y-1.5">
                  <h3
                    className="text-[9.5px] font-mono uppercase tracking-[0.15em] pb-0.5 border-b"
                    style={{ color: primary, borderColor: accent }}
                  >
                    Formations & Diplômes
                  </h3>
                  <div className="space-y-1.5">
                    {visibleEducations.map((ed) => (
                      <div key={ed.id}>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[10px] font-bold">
                            {ed.degree || 'Diplôme'}
                          </span>
                          <span
                            className="text-[9px] font-mono shrink-0"
                            style={{ color: accent }}
                          >
                            {ed.year}
                          </span>
                        </div>
                        <p className="text-[9px] text-[#16120E]/70">
                          {ed.school}
                          {ed.details.trim() ? ` — ${ed.details}` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {cv.references.trim() && (
                <div className="mt-auto pt-2 border-t border-[#16120E]/10">
                  <p className="text-[9px] text-[#16120E]/65">
                    <strong className="uppercase tracking-wider">
                      Références :
                    </strong>{' '}
                    {cv.references}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Editorial or Modern Top-Header Layouts */
          <div className="flex-1 flex flex-col">
            <header
              className="px-6 py-5 flex items-center justify-between gap-4"
              style={{
                backgroundColor: isModern ? primary : secondary,
                color: isModern ? '#FAF7F0' : '#16120E',
                borderBottom: `2px solid ${accent}`,
              }}
            >
              <div className="min-w-0 space-y-1">
                <h2
                  className={`${fontFamilyClass} text-2xl sm:text-3xl font-bold leading-tight truncate`}
                >
                  {cv.fullName.trim() || 'Votre Nom Complet'}
                </h2>
                <p
                  className="text-[10.5px] font-bold uppercase tracking-widest"
                  style={{ color: accent }}
                >
                  {cv.jobTitle.trim() || selectedModel.clientSector}
                </p>
                <p className="text-[9.5px] opacity-85 truncate">
                  {[
                    cv.phone.trim() || '+237 6XX XX XX XX',
                    cv.email.trim() || 'contact@exemple.cm',
                    cv.location.trim() || 'Douala, Cameroun',
                  ].join(' · ')}
                </p>
                {cv.availability.trim() && (
                  <p className="text-[9px] opacity-75">{cv.availability}</p>
                )}
              </div>

              {safePhoto && (
                <img
                  src={safePhoto}
                  alt={cv.fullName || 'Portrait'}
                  className={`w-18 h-18 sm:w-20 sm:h-20 object-cover shrink-0 border-2 ${
                    cv.photoShape === 'circle' ? 'rounded-full' : 'rounded-xl'
                  }`}
                  style={{ borderColor: accent }}
                />
              )}
            </header>

            <div className="p-6 flex-1 flex flex-col gap-3.5 text-[10px]">
              <div>
                <h3
                  className="text-[9.5px] font-mono uppercase tracking-[0.15em] pb-0.5 border-b mb-1"
                  style={{ color: primary, borderColor: accent }}
                >
                  Profil Professionnel
                </h3>
                <p className="leading-relaxed text-[#16120E]/85">
                  {cv.summary.trim() ||
                    'Décrivez ici votre parcours, vos forces clés et votre objectif professionnel.'}
                </p>
              </div>

              {visibleExperiences.length > 0 && (
                <div className="space-y-2">
                  <h3
                    className="text-[9.5px] font-mono uppercase tracking-[0.15em] pb-0.5 border-b"
                    style={{ color: primary, borderColor: accent }}
                  >
                    Expériences Professionnelles
                  </h3>
                  {visibleExperiences.map((exp) => (
                    <div key={exp.id} className="space-y-0.5">
                      <div className="flex justify-between gap-2">
                        <strong className="text-[10.5px]">
                          {exp.role || 'Poste'} · {exp.company}
                        </strong>
                        <span
                          className="font-mono text-[9px] shrink-0"
                          style={{ color: accent }}
                        >
                          {exp.period}
                        </span>
                      </div>
                      <p className="text-[9px] text-[#16120E]/80 whitespace-pre-line">
                        {exp.highlights}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {visibleEducations.length > 0 && (
                <div className="space-y-1.5">
                  <h3
                    className="text-[9.5px] font-mono uppercase tracking-[0.15em] pb-0.5 border-b"
                    style={{ color: primary, borderColor: accent }}
                  >
                    Formations & Diplômes
                  </h3>
                  {visibleEducations.map((ed) => (
                    <div
                      key={ed.id}
                      className="flex justify-between gap-2 text-[9.5px]"
                    >
                      <span>
                        <strong>{ed.degree}</strong> — {ed.school}
                      </span>
                      <span
                        className="font-mono text-[9px] shrink-0"
                        style={{ color: accent }}
                      >
                        {ed.year}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 pt-1">
                {visibleSkills.length > 0 && (
                  <div className="space-y-1">
                    <h3
                      className="text-[9.5px] font-mono uppercase tracking-[0.15em] pb-0.5 border-b"
                      style={{ color: primary, borderColor: accent }}
                    >
                      Compétences
                    </h3>
                    <div className="space-y-1">
                      {visibleSkills.map((sk) => (
                        <div
                          key={sk.id}
                          className="flex items-center justify-between text-[9px]"
                        >
                          <span className="truncate pr-2">{sk.name}</span>
                          <span className="font-mono" style={{ color: accent }}>
                            {sk.level}/5
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {visibleLanguages.length > 0 && (
                    <div className="space-y-1">
                      <h3
                        className="text-[9.5px] font-mono uppercase tracking-[0.15em] pb-0.5 border-b"
                        style={{ color: primary, borderColor: accent }}
                      >
                        Langues
                      </h3>
                      {visibleLanguages.map((lg) => (
                        <p key={lg.id} className="text-[9px]">
                          <strong>{lg.language}</strong> — {lg.level}
                        </p>
                      ))}
                    </div>
                  )}
                  {(cv.interests.trim() || personalBits.length > 0) && (
                    <div className="text-[9px] text-[#16120E]/75 space-y-0.5">
                      {personalBits.length > 0 && (
                        <p>{personalBits.join(' · ')}</p>
                      )}
                      {cv.interests.trim() && (
                        <p>
                          <strong>Intérêts :</strong> {cv.interests}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {cv.references.trim() && (
                <div className="mt-auto pt-2 border-t border-[#16120E]/10 text-[9px] text-[#16120E]/65">
                  <strong>Références :</strong> {cv.references}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Studio Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#16120E]/10">
        <div>
          <p className="text-xs font-mono text-[#C68B2C]">
            Atelier CV Gratuit · {selectedModel.code} · {completedSections}/6
            sections renseignées
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#16120E]">
            Composez votre CV complet prêt à envoyer
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCv(SAMPLE_CV_DATA)}
            className="px-3.5 py-2 rounded-lg border border-[#16120E]/20 text-xs font-semibold text-[#16120E] hover:bg-[#F2ECE0] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C68B2C]" />
            Charger exemple complet
          </button>
          <button
            type="button"
            onClick={() => setCv(DEFAULT_EMPTY_CV)}
            className="px-3.5 py-2 rounded-lg border border-[#16120E]/20 text-xs font-semibold text-[#16120E]/75 hover:bg-[#F2ECE0] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Tout vider
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(selectedModel.id)}
            className={`px-3.5 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              isFav
                ? 'bg-[#B84A27] text-white border-[#B84A27]'
                : 'border-[#16120E]/20 text-[#16120E] hover:bg-[#F2ECE0]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
            {isFav ? 'Favori' : 'Sauvegarder'}
          </button>
        </div>
      </div>

      {/* Main Split: Live A4 Preview Left (Sticky) + Multi-Tab Form Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Real-Time A4 Document Preview */}
        <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#16120E]/65">
            <span>Aperçu A4 en temps réel · Brouillon sauvegardé automatiquement</span>
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="inline-flex items-center gap-1 font-semibold text-[#16120E] hover:text-[#C68B2C] cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Agrandir
            </button>
          </div>

          {renderA4Sheet(true)}
        </div>

        {/* Right: Complete Guided CV Form */}
        <div className="lg:col-span-6 bg-white border border-[#16120E]/12 rounded-2xl p-5 sm:p-7 space-y-6">
          {/* Form Navigation Tabs */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-[#FAF7F0] rounded-xl border border-[#16120E]/8">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#16120E] text-[#FAF7F0]'
                      : 'text-[#16120E]/75 hover:text-[#16120E]'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Identité & Photo */}
          {activeTab === 'identite' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#FAF7F0] border border-[#16120E]/10">
                <div className="flex items-center gap-3.5">
                  {safePhoto ? (
                    <img
                      src={safePhoto}
                      alt="Aperçu photo"
                      className="w-14 h-14 rounded-full object-cover border border-[#C68B2C]"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-[#16120E]/10 flex items-center justify-center text-[#16120E]/50">
                      <ImagePlus className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-semibold text-[#16120E]">
                      Photo de profil (optionnelle)
                    </p>
                    <p className="text-[11px] text-[#16120E]/60">
                      JPG, PNG ou WebP · max 2 Mo
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-2 rounded-lg bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] cursor-pointer"
                  >
                    Choisir une photo
                  </button>
                  {cv.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => setCv({ ...cv, photoDataUrl: '' })}
                      className="px-2.5 py-2 rounded-lg border border-[#16120E]/20 text-xs text-[#B84A27] hover:bg-[#F2ECE0] cursor-pointer"
                    >
                      Retirer
                    </button>
                  )}
                </div>
              </div>

              {photoError && (
                <p className="text-xs text-[#B84A27]">{photoError}</p>
              )}

              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#16120E]/70 font-medium">
                  Style de cadre photo :
                </span>
                {(
                  [
                    { id: 'circle', label: 'Rond' },
                    { id: 'rounded', label: 'Carré doux' },
                    { id: 'hidden', label: 'Sans photo' },
                  ] as Array<{ id: CvPhotoShape; label: string }>
                ).map((shape) => (
                  <button
                    key={shape.id}
                    type="button"
                    onClick={() => setCv({ ...cv, photoShape: shape.id })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      cv.photoShape === shape.id
                        ? 'bg-[#C68B2C] text-white'
                        : 'bg-[#F2ECE0] text-[#16120E]/75'
                    }`}
                  >
                    {shape.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Prénom & Nom complet *
                  </label>
                  <input
                    type="text"
                    value={cv.fullName}
                    onChange={(e) => setCv({ ...cv, fullName: e.target.value })}
                    placeholder="Ex: Jean-Paul Mbarga"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Intitulé du poste visé *
                  </label>
                  <input
                    type="text"
                    value={cv.jobTitle}
                    onChange={(e) => setCv({ ...cv, jobTitle: e.target.value })}
                    placeholder="Ex: Comptable Senior / Développeur Web"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Disponibilité / Accroche courte
                </label>
                <input
                  type="text"
                  value={cv.availability}
                  onChange={(e) =>
                    setCv({ ...cv, availability: e.target.value })
                  }
                  placeholder="Ex: Disponible immédiatement · Temps plein ou mission"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Âge / Date naissance
                  </label>
                  <input
                    type="text"
                    value={cv.birthInfo}
                    onChange={(e) =>
                      setCv({ ...cv, birthInfo: e.target.value })
                    }
                    placeholder="Ex: 28 ans"
                    className="w-full px-3 py-2 rounded-lg border border-[#16120E]/18 text-xs focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Nationalité
                  </label>
                  <input
                    type="text"
                    value={cv.nationality}
                    onChange={(e) =>
                      setCv({ ...cv, nationality: e.target.value })
                    }
                    placeholder="Ex: Camerounaise"
                    className="w-full px-3 py-2 rounded-lg border border-[#16120E]/18 text-xs focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Permis de conduire
                  </label>
                  <input
                    type="text"
                    value={cv.drivingLicense}
                    onChange={(e) =>
                      setCv({ ...cv, drivingLicense: e.target.value })
                    }
                    placeholder="Ex: Permis B"
                    className="w-full px-3 py-2 rounded-lg border border-[#16120E]/18 text-xs focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Coordonnées & Profil */}
          {activeTab === 'profil' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Téléphone / WhatsApp *
                  </label>
                  <input
                    type="text"
                    value={cv.phone}
                    onChange={(e) => setCv({ ...cv, phone: e.target.value })}
                    placeholder="+237 6XX XX XX XX"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm font-mono focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    E-mail professionnel *
                  </label>
                  <input
                    type="email"
                    value={cv.email}
                    onChange={(e) => setCv({ ...cv, email: e.target.value })}
                    placeholder="nom@exemple.cm"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Ville & Pays *
                  </label>
                  <input
                    type="text"
                    value={cv.location}
                    onChange={(e) => setCv({ ...cv, location: e.target.value })}
                    placeholder="Ex: Akwa, Douala · Cameroun"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    LinkedIn / Portfolio (optionnel)
                  </label>
                  <input
                    type="text"
                    value={cv.website}
                    onChange={(e) => setCv({ ...cv, website: e.target.value })}
                    placeholder="linkedin.com/in/votre-profil"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Profil / Résumé professionnel *
                </label>
                <textarea
                  rows={5}
                  value={cv.summary}
                  onChange={(e) => setCv({ ...cv, summary: e.target.value })}
                  placeholder="Présentez en 3 à 4 lignes vos années d'expérience, vos spécialités et ce que vous apportez à l'entreprise..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-sm focus:outline-none focus:border-[#C68B2C]"
                />
              </div>
            </div>
          )}

          {/* Tab 3: Expériences Professionnelles */}
          {activeTab === 'experiences' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#16120E]/70">
                  Listez vos postes du plus récent au plus ancien. Un saut de
                  ligne dans les missions crée une puce automatique.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setCv((prev) => ({
                      ...prev,
                      experiences: [
                        ...prev.experiences,
                        {
                          id: `exp-${Date.now()}`,
                          role: '',
                          company: '',
                          city: '',
                          period: '',
                          highlights: '',
                        },
                      ],
                    }))
                  }
                  className="px-3 py-2 rounded-lg bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Ajouter un poste
                </button>
              </div>

              <div className="space-y-4 max-h-[440px] overflow-y-auto pr-1">
                {cv.experiences.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="p-4 rounded-xl bg-[#FAF7F0] border border-[#16120E]/10 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-[#C68B2C]">
                        Expérience #{idx + 1}
                      </span>
                      {cv.experiences.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCv((prev) => ({
                              ...prev,
                              experiences: prev.experiences.filter(
                                (item) => item.id !== exp.id
                              ),
                            }))
                          }
                          className="text-xs text-[#B84A27] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Supprimer
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) =>
                          updateExp(exp.id, 'role', e.target.value)
                        }
                        placeholder="Intitulé du poste"
                        className="px-3 py-2 rounded-lg bg-white border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                      />
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) =>
                          updateExp(exp.id, 'company', e.target.value)
                        }
                        placeholder="Entreprise / Organisme"
                        className="px-3 py-2 rounded-lg bg-white border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                      />
                      <input
                        type="text"
                        value={exp.city}
                        onChange={(e) =>
                          updateExp(exp.id, 'city', e.target.value)
                        }
                        placeholder="Ville (ex: Douala)"
                        className="px-3 py-2 rounded-lg bg-white border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                      />
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) =>
                          updateExp(exp.id, 'period', e.target.value)
                        }
                        placeholder="Période (ex: 2022 – Présent)"
                        className="px-3 py-2 rounded-lg bg-white border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                      />
                    </div>

                    <textarea
                      rows={3}
                      value={exp.highlights}
                      onChange={(e) =>
                        updateExp(exp.id, 'highlights', e.target.value)
                      }
                      placeholder="Missions et résultats clés (une ligne par puce)..."
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: Formations & Diplômes */}
          {activeTab === 'formations' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#16120E]/70">
                  Diplômes universitaires, baccalauréat, certifications ou
                  attestations de formation.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setCv((prev) => ({
                      ...prev,
                      educations: [
                        ...prev.educations,
                        {
                          id: `edu-${Date.now()}`,
                          degree: '',
                          school: '',
                          year: '',
                          details: '',
                        },
                      ],
                    }))
                  }
                  className="px-3 py-2 rounded-lg bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Ajouter un diplôme
                </button>
              </div>

              <div className="space-y-4 max-h-[440px] overflow-y-auto pr-1">
                {cv.educations.map((ed, idx) => (
                  <div
                    key={ed.id}
                    className="p-4 rounded-xl bg-[#FAF7F0] border border-[#16120E]/10 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-[#C68B2C]">
                        Formation #{idx + 1}
                      </span>
                      {cv.educations.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCv((prev) => ({
                              ...prev,
                              educations: prev.educations.filter(
                                (item) => item.id !== ed.id
                              ),
                            }))
                          }
                          className="text-xs text-[#B84A27] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Supprimer
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={ed.degree}
                        onChange={(e) =>
                          updateEdu(ed.id, 'degree', e.target.value)
                        }
                        placeholder="Diplôme / Certification"
                        className="px-3 py-2 rounded-lg bg-white border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                      />
                      <input
                        type="text"
                        value={ed.year}
                        onChange={(e) =>
                          updateEdu(ed.id, 'year', e.target.value)
                        }
                        placeholder="Année(s) (ex: 2020 – 2023)"
                        className="px-3 py-2 rounded-lg bg-white border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                      />
                    </div>
                    <input
                      type="text"
                      value={ed.school}
                      onChange={(e) =>
                        updateEdu(ed.id, 'school', e.target.value)
                      }
                      placeholder="Établissement / Université"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                    />
                    <input
                      type="text"
                      value={ed.details}
                      onChange={(e) =>
                        updateEdu(ed.id, 'details', e.target.value)
                      }
                      placeholder="Mention, spécialisation ou sujet de mémoire (optionnel)"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 5: Compétences, Langues, Intérêts & Références */}
          {activeTab === 'competences' && (
            <div className="space-y-5 max-h-[460px] overflow-y-auto pr-1">
              {/* Skills */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">
                    Compétences & Outils
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCv((prev) => ({
                        ...prev,
                        skills: [
                          ...prev.skills,
                          { id: `sk-${Date.now()}`, name: '', level: 4 },
                        ],
                      }))
                    }
                    className="text-xs font-semibold text-[#C68B2C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter
                  </button>
                </div>

                {cv.skills.map((sk) => (
                  <div key={sk.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={sk.name}
                      onChange={(e) =>
                        updateSkill(sk.id, { name: e.target.value })
                      }
                      placeholder="Ex: Excel, Comptabilité OHADA, React..."
                      className="flex-1 px-3 py-2 rounded-lg border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                    />
                    <select
                      value={sk.level}
                      onChange={(e) =>
                        updateSkill(sk.id, {
                          level: Number(e.target.value) as 1 | 2 | 3 | 4 | 5,
                        })
                      }
                      className="px-2.5 py-2 rounded-lg border border-[#16120E]/15 text-xs bg-white"
                    >
                      <option value={5}>5/5 · Expert</option>
                      <option value={4}>4/5 · Avancé</option>
                      <option value={3}>3/5 · Maîtrisé</option>
                      <option value={2}>2/5 · Intermédiaire</option>
                      <option value={1}>1/5 · Notions</option>
                    </select>
                    <button
                      type="button"
                      aria-label="Supprimer compétence"
                      onClick={() =>
                        setCv((prev) => ({
                          ...prev,
                          skills: prev.skills.filter((s) => s.id !== sk.id),
                        }))
                      }
                      className="p-2 text-[#16120E]/50 hover:text-[#B84A27] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Languages */}
              <div className="space-y-2.5 pt-3 border-t border-[#16120E]/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Langues parlées</span>
                  <button
                    type="button"
                    onClick={() =>
                      setCv((prev) => ({
                        ...prev,
                        languages: [
                          ...prev.languages,
                          {
                            id: `lg-${Date.now()}`,
                            language: '',
                            level: 'Courant',
                          },
                        ],
                      }))
                    }
                    className="text-xs font-semibold text-[#C68B2C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter
                  </button>
                </div>

                {cv.languages.map((lg) => (
                  <div key={lg.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={lg.language}
                      onChange={(e) =>
                        updateLang(lg.id, { language: e.target.value })
                      }
                      placeholder="Ex: Français, Anglais..."
                      className="flex-1 px-3 py-2 rounded-lg border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                    />
                    <input
                      type="text"
                      value={lg.level}
                      onChange={(e) =>
                        updateLang(lg.id, { level: e.target.value })
                      }
                      placeholder="Niveau (ex: Bilingue)"
                      className="w-40 px-3 py-2 rounded-lg border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                    />
                    <button
                      type="button"
                      aria-label="Supprimer langue"
                      onClick={() =>
                        setCv((prev) => ({
                          ...prev,
                          languages: prev.languages.filter(
                            (item) => item.id !== lg.id
                          ),
                        }))
                      }
                      className="p-2 text-[#16120E]/50 hover:text-[#B84A27] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Interests & References */}
              <div className="space-y-3 pt-3 border-t border-[#16120E]/10">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Centres d’intérêt & Engagements associatifs
                  </label>
                  <input
                    type="text"
                    value={cv.interests}
                    onChange={(e) =>
                      setCv({ ...cv, interests: e.target.value })
                    }
                    placeholder="Ex: Bénévolat, Lecture, Sport, Arts visuels..."
                    className="w-full px-3 py-2 rounded-lg border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Références professionnelles
                  </label>
                  <input
                    type="text"
                    value={cv.references}
                    onChange={(e) =>
                      setCv({ ...cv, references: e.target.value })
                    }
                    placeholder="Ex: Disponibles sur demande (ou Nom · Poste · Téléphone)"
                    className="w-full px-3 py-2 rounded-lg border border-[#16120E]/15 text-xs focus:outline-none focus:border-[#C68B2C]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 6: Style, Mise en page & Choix parmi les 26 modèles */}
          {activeTab === 'style' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <span className="text-xs font-semibold block">
                  Structure de la page A4 :
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'sidebar', label: 'Colonne Latérale' },
                      { id: 'editorial', label: 'Éditorial Classique' },
                      { id: 'modern', label: 'Moderne Bandeau' },
                    ] as Array<{ id: CvLayoutStyle; label: string }>
                  ).map((lay) => (
                    <button
                      key={lay.id}
                      type="button"
                      onClick={() => setCv({ ...cv, layoutStyle: lay.id })}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                        cv.layoutStyle === lay.id
                          ? 'border-[#C68B2C] bg-[#FAF7F0] text-[#16120E]'
                          : 'border-[#16120E]/15 text-[#16120E]/70'
                      }`}
                    >
                      {lay.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold block">
                  Typographie des titres :
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'serif', label: 'Classique Serif (Prestige)' },
                      { id: 'sans', label: 'Moderne Sans (Épuré)' },
                    ] as Array<{ id: CvFontStyle; label: string }>
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setCv({ ...cv, fontStyle: f.id })}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                        cv.fontStyle === f.id
                          ? 'border-[#C68B2C] bg-[#FAF7F0] text-[#16120E]'
                          : 'border-[#16120E]/15 text-[#16120E]/70'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold block">
                  Palette traditionnelle Bantu :
                </span>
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
                        className={`p-2.5 rounded-lg border text-left flex items-center gap-2 text-xs cursor-pointer ${
                          active
                            ? 'border-[#C68B2C] bg-[#FAF7F0] font-semibold'
                            : 'border-[#16120E]/15'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full shrink-0"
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

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Basculer parmi les 26 modèles de CV gratuits :
                </label>
                <select
                  value={selectedModel.id}
                  onChange={(e) => {
                    const found = cvCatalogItems.find(
                      (c) => c.id === e.target.value
                    );
                    if (found) setSelectedModel(found);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#16120E]/18 text-xs bg-white focus:outline-none focus:border-[#C68B2C]"
                >
                  {cvCatalogItems.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.code} — {m.title} ({m.motifStyle})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Export & Final Actions */}
          <div className="pt-5 border-t border-[#16120E]/12 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#16120E]/65">Tarif Atelier CV</span>
              <span className="font-mono font-bold text-[#133126] tabular-nums">
                0 FCFA · Gratuit & Illimité
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handlePrintPdf}
                className="py-3.5 px-4 rounded-xl bg-[#133126] text-white text-xs font-semibold hover:bg-[#1a4334] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Enregistrer en PDF (A4)
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadFullCvHtml(selectedModel, cv, selectedPalette)
                }
                className="py-3.5 px-4 rounded-xl bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Télécharger fichier HTML
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onSaveToOrders(
                  selectedModel,
                  `${cv.fullName || 'Candidat'} · ${cv.jobTitle || selectedModel.title}`
                );
                setSavedOrderNotice(true);
                setTimeout(() => setSavedOrderNotice(false), 3000);
              }}
              className="w-full py-2.5 px-4 rounded-xl border border-[#16120E]/18 text-xs font-semibold text-[#16120E] hover:bg-[#F2ECE0] cursor-pointer"
            >
              {savedOrderNotice
                ? 'CV ajouté au panier gratuit (0 FCFA) !'
                : 'Enregistrer aussi ce CV dans mes commandes (0 FCFA)'}
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen A4 Lightbox */}
      {fullscreen && (
        <div
          onClick={() => setFullscreen(false)}
          className="fixed inset-0 z-50 bg-[#16120E]/90 flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            aria-label="Fermer l’aperçu agrandi"
            className="fixed top-5 right-5 p-2.5 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl my-auto"
          >
            {renderA4Sheet(false)}
          </div>
        </div>
      )}
    </div>
  );
};
