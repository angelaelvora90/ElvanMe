export type ServiceCategoryId =
  | 'logo'
  | 'banniere'
  | 'flyers'
  | 'cv_gratuit'
  | 'carte_voeux'
  | 'carte_invitation';

export interface CategoryMeta {
  id: ServiceCategoryId;
  label: string;
  shortLabel: string;
  tagline: string;
  basePriceLabel: string;
  heroImage: string;
  count: number;
}

export interface CatalogItem {
  id: string;
  code: string;
  category: ServiceCategoryId;
  indexNumber: number;
  title: string;
  subtitle: string;
  clientSector: string;
  motifStyle:
    | 'Ndop Indigo'
    | 'Bamileke Or & Ébène'
    | 'Fang Sculpté'
    | 'Littoral Émeraude'
    | 'Savane Terracotta'
    | 'Sawa Nacre';
  priceXaf: number;
  deliveryHours: number;
  dimensions: string;
  formats: string[];
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  patternVariant: number;
  imageUrl: string;
  artworkImageUrl?: string;
  samplePdfUrl?: string;
  featured: boolean;
}

export const HERO_ATELIER_IMAGE =
  '/assets/aistudio/Vibrant_Digital_Promotion_for_BantuCrea_in_Douala_b3db0474.png';

export const PACKS_ROYAUX_IMAGE =
  '/src/assets/images/collection_packs_royaux_1795785445192.jpg';

const CATEGORY_IMAGES: Record<ServiceCategoryId, string> = {
  logo: '/assets/aistudio/Modern_Logo_for_BantuCrea_with_Geometric_Shapes_854a8f6c.png',
  banniere: '/src/assets/images/collection_banniere_panorama_1795785443793.jpg',
  flyers: '/assets/aistudio/flyer_boutique_1_40c78d4f.jpg',
  cv_gratuit: '/src/assets/images/collection_cv_atelier_1795785445383.jpg',
  carte_voeux: '/assets/aistudio/carte_voeux_nouvel_an_sawa_81308ffc.jpg',
  carte_invitation:
    '/assets/aistudio/carte_voeux_mariage_colonial_-_Copie_2a9b9f93.jpg',
};

const CATEGORY_ARTWORK_POOLS: Record<ServiceCategoryId, string[]> = {
  logo: [
    '/assets/aistudio/Modern_Logo_for_BantuCrea_with_Geometric_Shapes_854a8f6c.png',
    '/assets/aistudio/BantuCrea_Logo_Cr_atif_Moderne_dd065d8b.png',
    '/assets/aistudio/Design_sans_titre_01fa706c.png',
    '/assets/aistudio/Design_sans_titre.png_111111_b2e2baad.png',
    '/assets/aistudio/Design_sans_titre.png_22222_9bb8579c.png',
    '/assets/aistudio/Publication_Instagram_-_MEDIA_AGENT_05d77a6c.png',
  ],
  banniere: [
    '/src/assets/images/collection_banniere_panorama_1795785443793.jpg',
    '/assets/aistudio/Vibrant_Digital_Promotion_for_BantuCrea_in_Douala_b3db0474.png',
    '/assets/aistudio/Cinematic_promotion_for_BantuCrea_with_neon_design_7ac69886.png',
    '/assets/aistudio/BantuCrea_Design___CV_Flyers_in_Douala_aaf75fa1.jpg',
    '/assets/aistudio/Vid_o_promotionnelle_design_graphique_et_branding_CV__flyers__cartes_de_v_ux_94cecaec.png',
    '/assets/aistudio/Publication_Instagram_-_MEDIA_AGENT_05d77a6c.png',
    '/src/assets/images/collection_packs_royaux_1795785445192.jpg',
  ],
  flyers: [
    '/assets/aistudio/flyer_boutique_1_40c78d4f.jpg',
    '/assets/aistudio/flyer_rest_mod_1_panafricain_698e19a7.jpg',
    '/assets/aistudio/modele1_royal_6services_43762837.png',
    '/assets/aistudio/modele2_savane_7091b72c.png',
    '/assets/aistudio/modele3_lumiere_6services_1f79ae0f.png',
    '/assets/aistudio/modele4_afrochic_0a73b98a.png',
    '/assets/aistudio/modele5_wouri_6353fed8.png',
    '/assets/aistudio/flyer_acc_1_foret_bbcd4ad8.jpg',
    '/assets/aistudio/flyer_access_1__1__18499f57.jpg',
    '/assets/aistudio/flyer_access_2__1__-_Copie_84f6aaa8.jpg',
    '/assets/aistudio/flyer_accessoires_1_c6aad47e.jpg',
    '/assets/aistudio/flyer_accessoires_2_-_Copie_244bca44.jpg',
    '/assets/aistudio/flyer_bout_1_colonial_-_Copie_c4106db3.jpg',
    '/assets/aistudio/flyer_bout_2_panafricain_-_Copie_296e524c.jpg',
    '/assets/aistudio/flyer_boutique_2_1730e311.jpg',
    '/assets/aistudio/flyer_boutique_vetements_2_4e4883db.jpg',
    '/assets/aistudio/flyer_rest_1_sawa_619b6221.jpg',
    '/assets/aistudio/flyer_rest_3_foret_f0cf88ed.jpg',
    '/assets/aistudio/flyer_rest_mod_1_abdd9579.jpg',
    '/assets/aistudio/flyer_rest_mod_2_colonial_4b441890.jpg',
    '/assets/aistudio/flyer_rest_mod_3_sahel_7885bf1e.jpg',
    '/assets/aistudio/flyer_rest_trad_1_a2aed39e.jpg',
    '/assets/aistudio/flyer_restaurant_moderne_1_a0993b52.jpg',
    '/assets/aistudio/flyer_restaurant_moderne_2_f836cbb4.jpg',
    '/assets/aistudio/flyer_restaurant_moderne_3_a8e67015.jpg',
    '/assets/aistudio/test_theme_sawa_-_Copie_d1a711f6.jpg',
  ],
  cv_gratuit: ['/src/assets/images/collection_cv_atelier_1795785445383.jpg'],
  carte_voeux: [
    '/assets/aistudio/carte_voeux_nouvel_an_sawa_81308ffc.jpg',
    '/assets/aistudio/carte_voeux_anniv_bamoun_d578aab1.jpg',
    '/assets/aistudio/carte_voeux_felicitations_sahel_401fa5a7.jpg',
    '/assets/aistudio/carte_voeux_noel_foret_34ea150b.jpg',
    '/assets/aistudio/carte_voeux_naissance_panaf_38ae215a.jpg',
    '/src/assets/images/collection_voeux_celebration_1795785443954.jpg',
  ],
  carte_invitation: [
    '/assets/aistudio/carte_voeux_mariage_colonial_-_Copie_2a9b9f93.jpg',
    '/assets/aistudio/carte_voeux_anniv_bamoun_d578aab1.jpg',
    '/assets/aistudio/carte_voeux_felicitations_sahel_401fa5a7.jpg',
    '/assets/aistudio/carte_voeux_naissance_panaf_38ae215a.jpg',
    '/assets/aistudio/modele1_royal_e7154fd4.png',
    '/assets/aistudio/modele4_afrochic_6services_d9cd22e6.png',
    '/assets/aistudio/modele2_savane_6services_10353ea4.png',
    '/assets/aistudio/modele5_wouri_6services_6f1ec6dc.png',
  ],
};

const CV_SAMPLE_PDFS = [
  '/assets/aistudio/Angela_Elvora_Professionnel_a81344e8.pdf',
  '/assets/aistudio/BantuCrea_CV_c235f911.pdf',
  '/assets/aistudio/BantuCrea_cv__1__786228fc.pdf',
  '/assets/aistudio/BantuCrea_cards_51b40a5a.pdf',
  '/assets/aistudio/BantuCrea_f73b4bef.pdf',
];

export interface BundlePack {
  id: string;
  title: string;
  subtitle: string;
  itemIds: string[];
  originalPriceXaf: number;
  packPriceXaf: number;
  highlights: string[];
}

export const PACKS_ROYAUX: BundlePack[] = [
  {
    id: 'pack_entreprise',
    title: 'Pack Souverain Entreprise',
    subtitle: 'Identité complète pour lancer votre marque avec autorité.',
    itemIds: ['logo_001', 'banniere_001', 'flyers_001'],
    originalPriceXaf: 33000,
    packPriceXaf: 27000,
    highlights: [
      '1 Logo Royal vectoriel (SVG + Charte)',
      '1 Bannière Panoramique réseaux & vitrine',
      '1 Flyer A4 CMJN prêt pour impression',
    ],
  },
  {
    id: 'pack_ceremonie',
    title: 'Pack Cérémonie & Dot Royale',
    subtitle: 'Sublimez vos mariages coutumiers, galas et réceptions.',
    itemIds: ['carte_invitation_001', 'carte_voeux_001', 'flyers_003'],
    originalPriceXaf: 20500,
    packPriceXaf: 16500,
    highlights: [
      '1 Carte d’Invitation recto-verso & mobile',
      '1 Carte de Vœux / Remerciement assortie',
      '1 Programme / Affiche d’accueil',
    ],
  },
];

export const REAL_PORTFOLIO_HIGHLIGHTS = [
  {
    itemId: 'flyers_001',
    title: 'Élégance Bamiléké Mode',
    categoryLabel: 'Flyers & Affiches',
    image: '/assets/aistudio/flyer_boutique_1_40c78d4f.jpg',
  },
  {
    itemId: 'flyers_002',
    title: 'Afromod Gastronomie',
    categoryLabel: 'Flyers & Affiches',
    image: '/assets/aistudio/flyer_rest_mod_1_panafricain_698e19a7.jpg',
  },
  {
    itemId: 'carte_voeux_002',
    title: 'Vœux Royaux Bamoun',
    categoryLabel: 'Cartes de Vœux',
    image: '/assets/aistudio/carte_voeux_anniv_bamoun_d578aab1.jpg',
  },
  {
    itemId: 'carte_invitation_001',
    title: 'Félicitations Mariage',
    categoryLabel: 'Cartes d’Invitation',
    image: '/assets/aistudio/carte_voeux_mariage_colonial_-_Copie_2a9b9f93.jpg',
  },
  {
    itemId: 'logo_001',
    title: 'Emblème Géométrique Bantu',
    categoryLabel: 'Logos & Identités',
    image:
      '/assets/aistudio/Modern_Logo_for_BantuCrea_with_Geometric_Shapes_854a8f6c.png',
  },
  {
    itemId: 'flyers_003',
    title: 'Harmonie & Éclosion Royal',
    categoryLabel: 'Affiches Multi-Services',
    image: '/assets/aistudio/modele1_royal_6services_43762837.png',
  },
  {
    itemId: 'flyers_006',
    title: 'Édition AfroChic Émeraude',
    categoryLabel: 'Affiches Prestige',
    image: '/assets/aistudio/modele4_afrochic_0a73b98a.png',
  },
  {
    itemId: 'banniere_003',
    title: 'Campagne Digitale Douala',
    categoryLabel: 'Bannières & Promo',
    image:
      '/assets/aistudio/Cinematic_promotion_for_BantuCrea_with_neon_design_7ac69886.png',
  },
];

export const TESTIMONIALS = [
  {
    name: 'Clarisse Ndiaye-Fotso',
    role: 'Fondatrice',
    organization: 'Maison Sawa Botanique · Douala',
    quote:
      'Avant NTACE, nos packagings manquaient d’âme. Leur logo Couronne Bamoun et nos flyers Ndop ont doublé nos demandes en salon professionnel en trois mois.',
  },
  {
    name: 'Jean-Marc Essomba',
    role: 'Directeur Général',
    organization: 'Akwa Advisory Group · Yaoundé',
    quote:
      'Le suivi en temps réel et le règlement instantané par Orange Money rendent la collaboration limpide. L’identité visuelle reflète exactement notre héritage.',
  },
  {
    name: 'Bérénice Kamdem',
    role: 'Responsable Événementiel',
    organization: 'Cercle Culturel du Littoral · Kribi',
    quote:
      'Nos invitations de gala ont marqué tous nos invités. Et pouvoir échanger directement avec l’atelier sur WhatsApp fait toute la différence.',
  },
];

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'logo',
    label: 'Logos & Identités Royales',
    shortLabel: 'Logos',
    tagline:
      'Emblèmes vectoriels et monogrammes bâtis sur la géométrie sacrée Bantu.',
    basePriceLabel: 'À partir de 15 000 FCFA',
    heroImage: CATEGORY_IMAGES.logo,
    count: 26,
  },
  {
    id: 'banniere',
    label: 'Bannières & Enseignes',
    shortLabel: 'Bannières',
    tagline:
      'Visuels panoramiques haute définition pour vitrines, réseaux sociaux et salons.',
    basePriceLabel: 'À partir de 10 000 FCFA',
    heroImage: CATEGORY_IMAGES.banniere,
    count: 26,
  },
  {
    id: 'flyers',
    label: 'Flyers & Affiches',
    shortLabel: 'Flyers',
    tagline:
      '26 affiches illustrées prêtes pour impression CMJN et diffusion digitale.',
    basePriceLabel: 'À partir de 8 000 FCFA',
    heroImage: CATEGORY_IMAGES.flyers,
    count: 26,
  },
  {
    id: 'cv_gratuit',
    label: 'CV Gratuits & Modèles Pro',
    shortLabel: 'CV Gratuit',
    tagline:
      '26 modèles de curriculum vitae gratuits avec atelier A4 complet et PDF.',
    basePriceLabel: '0 FCFA · Gratuit',
    heroImage: CATEGORY_IMAGES.cv_gratuit,
    count: 26,
  },
  {
    id: 'carte_voeux',
    label: 'Cartes de Vœux Ancestrales',
    shortLabel: 'Cartes de Vœux',
    tagline:
      'Célébrations annuelles, vœux d’entreprise et hommages sur mesure.',
    basePriceLabel: 'À partir de 5 000 FCFA',
    heroImage: CATEGORY_IMAGES.carte_voeux,
    count: 26,
  },
  {
    id: 'carte_invitation',
    label: "Cartes d'Invitation & Cérémonies",
    shortLabel: 'Invitations',
    tagline:
      'Mariages coutumiers, galas royaux, baptêmes et réceptions de prestige.',
    basePriceLabel: 'À partir de 7 500 FCFA',
    heroImage: CATEGORY_IMAGES.carte_invitation,
    count: 26,
  },
];

const MOTIF_PALETTES: Array<{
  style: CatalogItem['motifStyle'];
  primary: string;
  secondary: string;
  accent: string;
}> = [
  {
    style: 'Bamileke Or & Ébène',
    primary: '#16120E',
    secondary: '#F5EFE2',
    accent: '#C68B2C',
  },
  {
    style: 'Ndop Indigo',
    primary: '#162844',
    secondary: '#F3F1EA',
    accent: '#D4A24E',
  },
  {
    style: 'Savane Terracotta',
    primary: '#3B1E14',
    secondary: '#FAF3E6',
    accent: '#C2592B',
  },
  {
    style: 'Littoral Émeraude',
    primary: '#133126',
    secondary: '#F4F1E8',
    accent: '#D19A36',
  },
  {
    style: 'Fang Sculpté',
    primary: '#1E1A17',
    secondary: '#EFE7D6',
    accent: '#A46B28',
  },
  {
    style: 'Sawa Nacre',
    primary: '#242936',
    secondary: '#FAF8F2',
    accent: '#B68634',
  },
];

const CATEGORY_SPECS: Record<
  ServiceCategoryId,
  {
    prefix: string;
    names: string[];
    sectors: string[];
    prices: number[];
    dimensions: string;
    formats: string[];
    deliveryHours: number;
  }
> = {
  logo: {
    prefix: 'LOG',
    names: [
      'Emblème Géométrique Bantu',
      'Signature Créative Moderne',
      'Couronne Bamoun',
      'Sceau du Wouri',
      'Étoile du Mont Cameroun',
      'Tissage Ndop Royal',
      'Tambour Mvet',
      'Panthère d’Ébène',
      'Cauris d’Or',
      'Lignage Bafoussam',
      'Soleil de Garoua',
      'Kribi Horizon',
      'Masque Téké',
      'Sceptre Bamiléké',
      'Aube de Yaoundé',
      'Palais Foumban',
      'Source de la Sanaga',
      'Argile de Maroua',
      'Chefferie Bandjoun',
      'Pirogue Sawa',
      'Forêt du Dja',
      'Écusson Beti',
      'Orfèvre de Douala',
      'Cercle des Anciens',
      'Héraut de Limbé',
      'Signature Ntace',
    ],
    sectors: [
      'Maison de Couture',
      'Fintech & Paiement',
      'Architecture & BTP',
      'Hôtellerie de Luxe',
      'Cosmétique Naturelle',
      'Agro-Industrie Bio',
      'Cabinet Juridique',
      'Label Musical',
      'Restaurant Gastronomique',
      'Galerie d’Art',
      'Clinique & Bien-être',
      'Tech & Innovation',
      'Joaillerie Artisanale',
    ],
    prices: [15000, 18000, 20000, 25000, 30000, 35000, 45000],
    dimensions: 'Vectoriel infini · 4000 × 4000 px',
    formats: ['SVG', 'PNG HD', 'PDF', 'Charte Graphique'],
    deliveryHours: 48,
  },
  banniere: {
    prefix: 'BAN',
    names: [
      'Panorama Ndop Digital',
      'Campagne Agence Douala',
      'Promo Nuit Néon Bantu',
      'Vitrine Marché Central',
      'Couverture Studio Média',
      'Façade Prestige Akwa',
      'Ruban Festival Ngondo',
      'En-tête LinkedIn Souverain',
      'Kakemono Salon Promote',
      'Bannière Boutique Cacao',
      'Bandeau Conférence Yaoundé',
      'Enseigne Café des Hauts',
      'Couverture Facebook Ébène',
      'Portail E-Commerce Bantu',
      'Affiche LED Bonanjo',
      'Stand Foire Internationale',
      'Header YouTube Culture',
      'Bannière Sommet Économique',
      'Vitrine Mode Africaine',
      'Enseigne Institut Beauté',
      'Panneau Immobilier Kribi',
      'Bandeau Lancement Produit',
      'Ruban Radio Culturelle',
      'Bannière Hôtel Mont Fébé',
      'Roll-up Forum Jeunesse',
      'Panorama Ntace Prestige',
    ],
    sectors: [
      'Réseaux Sociaux',
      'Salon Professionnel',
      'Commerce & Retail',
      'Événementiel',
      'Immobilier',
      'Média & Podcast',
      'Hôtellerie',
    ],
    prices: [10000, 12000, 15000, 18000, 22000, 25000],
    dimensions: '1920 × 640 px · 300 DPI',
    formats: ['PNG HD', 'JPG', 'PDF Print'],
    deliveryHours: 24,
  },
  flyers: {
    prefix: 'FLY',
    names: [
      'Élégance Bamiléké Mode',
      'Afromod Gastronomie Fusion',
      'Harmonie & Éclosion Royal',
      'Collection Savane Dorée',
      'Lumière Services Premium',
      'AfroChic Émeraude',
      'Prestige du Wouri',
      'Forêt & Accessoires Sawa',
      'Atelier Accessoires Chic',
      'Collection Bijoux & Sacs',
      'Parures d’Or & Tradition',
      'Édition Artisanat Royal',
      'Boutique Héritage Colonial',
      'Boutique Panafricaine',
      'Prêt-à-Porter Douala',
      'Garde-Robe Royale',
      'Saveurs du Littoral Sawa',
      'Table de la Forêt',
      'Bistro Moderne Bonapriso',
      'Gastronomie Traditionnelle',
      'Saveurs du Sahel Doré',
      'Cuisine Ancestrale Authentique',
      'Menu Signature Lounge',
      'Dîner Gastronomique Chic',
      'Table Contemporaine Ndop',
      'Édition Collector Sawa',
    ],
    sectors: [
      'Mode & Boutique',
      'Gastronomie & Lounge',
      'Bien-être & Coaching',
      'Accessoires & Luxe',
      'Culture & Festival',
      'Événementiel',
    ],
    prices: [8000, 10000, 12000, 15000, 18000, 20000],
    dimensions: 'A4 / A5 · 1080 × 1350 px',
    formats: ['PDF CMJN', 'PNG Social', 'JPG HD'],
    deliveryHours: 24,
  },
  cv_gratuit: {
    prefix: 'CVG',
    names: [
      'Élite Direction Générale',
      'Ingénieur Logiciel Yaoundé',
      'Architecte & Urbaniste',
      'Auditeur Finance & Banque',
      'Directrice Artistique Bantu',
      'Chef de Projet Digital',
      'Juriste & Avocat d’Affaires',
      'Médecin & Chercheur',
      'Consultant Stratégie',
      'Spécialiste Marketing & Com',
      'Jeune Diplômé Dynamique',
      'Responsable Logistique Port',
      'Enseignant & Formateur',
      'Analyste Données & IA',
      'Designer Produit UI/UX',
      'Comptable & Gestionnaire',
      'Entrepreneur Fondateur',
      'Ingénieur Agronome',
      'Journaliste & Rédacteur',
      'Responsable RH & Talents',
      'Développeur Full-Stack',
      'Commercial Grands Comptes',
      'Pharmacien & Santé',
      'Photographe & Vidéaste',
      'Coordinateur ONG',
      'Classique Intemporel Ntace',
    ],
    sectors: [
      'Direction & Cadre',
      'Ingénierie & Tech',
      'Finance & Droit',
      'Création & Média',
      'Santé & Sciences',
      'Premier Emploi',
    ],
    prices: [0],
    dimensions: 'A4 Portrait · Prêt pour PDF',
    formats: ['PDF Gratuit', 'HTML Imprimable', 'SVG'],
    deliveryHours: 0,
  },
  carte_voeux: {
    prefix: 'VOE',
    names: [
      'Bonne Année Sawa Douala',
      'Anniversaire Royal Bamoun',
      'Félicitations du Sahel',
      'Noël de la Forêt Sacrée',
      'Naissance Panafricaine',
      'Vœux Dorés Célébration',
      'Hommage aux Anciens',
      'Prospérité & Moisson d’Or',
      'Soleil de Fête des Mères',
      'Gratitude d’Entreprise',
      'Bénédiction du Foyer',
      'Éclat de Fin d’Année',
      'Vœux de Paix & Unité',
      'Célébration Réussite Bac',
      'Carte Merci Partenaires',
      'Joyeux Anniversaire Or',
      'Douceur du Littoral',
      'Fierté & Distinction',
      'Fleur de Savane',
      'Mémoire & Transmission',
      'Étoile d’Espérance',
      'Vœux Direction Corporative',
      'Harmonie Familiale',
      'Célébration Jubilé',
      'Vœux Diaspora Connectée',
      'Édition Dorée Ntace',
    ],
    sectors: [
      'Nouvel An & Fêtes',
      'Anniversaire Royal',
      'Félicitations',
      'Naissances & Famille',
      'Vœux Corporatifs',
    ],
    prices: [5000, 6500, 8000, 10000, 12000, 15000],
    dimensions: '15 × 15 cm · 1200 × 1200 px',
    formats: ['PDF Print', 'PNG WhatsApp', 'SVG'],
    deliveryHours: 12,
  },
  carte_invitation: {
    prefix: 'INV',
    names: [
      'Mariage Amour Tropical',
      'Anniversaire Couronne Bamoun',
      'Félicitations & Réception Sahel',
      'Baptême & Naissance Royale',
      'Gala Royal Bamiléké',
      'Soirée AfroChic Prestige',
      'Cérémonie Savane Dorée',
      'Dîner de Gala du Wouri',
      'Mariage Coutumier Dot',
      'Dîner d’Honneur VIP',
      'Cérémonie de Chefferie',
      'Soirée Inauguration Siège',
      'Anniversaire 50 Ans Or',
      'Lancement Privé Galerie',
      'Fiançailles Traditionnelles',
      'Remise de Prix Excellence',
      'Cocktail Diplomatique',
      'Mariage Civil & Religieux',
      'Réception Jardin Émeraude',
      'Symposium des Leaders',
      'Nuit des Lauréats',
      'Invitation Vernissage',
      'Communion Solennelle',
      'Invitation Sommet Diaspora',
      'Réception Palais des Congrès',
      'Parchemin Scellé Ntace',
    ],
    sectors: [
      'Mariage & Dot',
      'Gala & Prestige',
      'Baptême & Famille',
      'Inauguration',
      'Protocole & VIP',
    ],
    prices: [7500, 10000, 12500, 15000, 18000, 22000],
    dimensions: 'A5 Recto-Verso · Format Mobile',
    formats: ['PDF Print', 'PNG WhatsApp HD', 'Carte Interactive'],
    deliveryHours: 24,
  },
};

function buildCatalog(): CatalogItem[] {
  const allItems: CatalogItem[] = [];
  const categories: ServiceCategoryId[] = [
    'logo',
    'banniere',
    'flyers',
    'cv_gratuit',
    'carte_voeux',
    'carte_invitation',
  ];

  for (const cat of categories) {
    const spec = CATEGORY_SPECS[cat];
    const artworkPool = CATEGORY_ARTWORK_POOLS[cat];

    spec.names.forEach((name, idx) => {
      const palette = MOTIF_PALETTES[idx % MOTIF_PALETTES.length];
      const sector = spec.sectors[idx % spec.sectors.length];
      const priceXaf = spec.prices[idx % spec.prices.length];
      const numStr = String(idx + 1).padStart(3, '0');
      const code = `${spec.prefix}-${numStr}`;

      // Assign distinct real uploaded/generated artwork where available:
      // - All 26 flyers get unique artwork directly (1-to-1)
      // - Logos, Banners, Greeting Cards & Invitations assign real artworks cleanly on matching slots
      const artworkImageUrl =
        cat === 'flyers'
          ? artworkPool[idx]
          : cat !== 'cv_gratuit' && idx < artworkPool.length
            ? artworkPool[idx]
            : undefined;

      const samplePdfUrl =
        cat === 'cv_gratuit' && idx < CV_SAMPLE_PDFS.length
          ? CV_SAMPLE_PDFS[idx]
          : undefined;

      allItems.push({
        id: `${cat}_${numStr}`,
        code,
        category: cat,
        indexNumber: idx + 1,
        title: name,
        subtitle:
          cat === 'cv_gratuit'
            ? `Modèle gratuit #${idx + 1} · Prêt à personnaliser`
            : `Création sur mesure #${idx + 1} · Héritage ${palette.style}`,
        clientSector: sector,
        motifStyle: palette.style,
        priceXaf,
        deliveryHours: spec.deliveryHours,
        dimensions: spec.dimensions,
        formats: spec.formats,
        primaryColor: palette.primary,
        secondaryColor: palette.secondary,
        accentColor: palette.accent,
        patternVariant: idx % 8,
        imageUrl: artworkImageUrl || CATEGORY_IMAGES[cat],
        artworkImageUrl,
        samplePdfUrl,
        featured: idx < 4,
      });
    });
  }

  return allItems;
}

export const CATALOG_ITEMS: CatalogItem[] = buildCatalog();

export function findCatalogItemById(id: string): CatalogItem | undefined {
  return CATALOG_ITEMS.find((item) => item.id === id);
}
