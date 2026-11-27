import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';
import { BantuDivider } from '../components/BantuMotifs';
import { useRouter } from '../contexts/RouterContext';
import { CATEGORIES, HERO_ATELIER_IMAGE } from '../data/catalog';

export const HomePage: React.FC = () => {
  const { navigate } = useRouter();

  return (
    <div>
      {/* Hero Split Showcase — Le Slogan Royal */}
      <section className="max-w-7xl mx-auto px-6 pt-10 pb-12 md:pt-14 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32 }}
            className="lg:col-span-6 flex flex-col justify-between py-2 space-y-8"
          >
            <div className="space-y-5">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C68B2C] font-medium">
                Studio de Création Numérique · Douala & Yaoundé
              </p>
              <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-semibold tracking-tight text-[#16120E] leading-[1.08] [text-wrap:balance]">
                L’élégance ancestrale Bantu, ciselée pour l’ère numérique.
              </h1>
              <p className="text-base text-[#16120E]/75 leading-relaxed max-w-xl">
                Signé <strong className="font-semibold">NTACE</strong>. Nous
                donnons vie à votre image de marque, vos événements et votre
                parcours professionnel à travers six collections de créations
                numériques sur mesure, payables en toute sécurité par Orange
                Money et MTN Mobile Money Cameroun.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate({ name: 'collections' })}
                className="px-6 py-3.5 rounded-xl bg-[#16120E] text-[#FAF7F0] text-sm font-semibold hover:bg-[#C68B2C] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                Découvrir nos catalogues
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  navigate({ name: 'atelier', itemId: 'cv_gratuit_001' })
                }
                className="px-5 py-3.5 rounded-xl bg-[#133126] text-[#FAF7F0] text-sm font-semibold hover:bg-[#1b4636] transition-colors whitespace-nowrap cursor-pointer"
              >
                Créer mon CV Gratuit
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.38 }}
            className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#16120E] min-h-[320px] lg:min-h-[440px]"
          >
            <img
              src={HERO_ATELIER_IMAGE}
              alt="Atelier créatif NTACE mêlant motifs Bantu Ndop et design numérique"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#16120E]/85 via-[#16120E]/20 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 text-[#FAF7F0] flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#D4A24E] uppercase tracking-wider">
                  Savoir-faire Bamiléké & Ndop
                </p>
                <p className="font-display text-2xl font-semibold mt-0.5">
                  Créations sur mesure · Livraison HD
                </p>
              </div>
              <span className="text-xs font-mono text-[#FAF7F0]/80">
                WhatsApp · +237 653 660 293
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Subtle Bantu Marquee Divider */}
      <div className="border-y border-[#16120E]/10 bg-[#F2ECE0]/70 overflow-hidden py-3">
        <div className="flex whitespace-nowrap animate-ntace-marquee text-xs font-mono uppercase tracking-[0.22em] text-[#16120E]/70">
          <span className="mx-6">
            Logos Royaux · Bannières Panoramiques · Flyers CMJN · 26 CV Gratuits
            · Cartes de Vœux · Cartes d’Invitation · Orange Money & MTN MoMo
            Cameroun · WhatsApp +237 653 660 293
          </span>
          <span className="mx-6" aria-hidden="true">
            Logos Royaux · Bannières Panoramiques · Flyers CMJN · 26 CV Gratuits
            · Cartes de Vœux · Cartes d’Invitation · Orange Money & MTN MoMo
            Cameroun · WhatsApp +237 653 660 293
          </span>
        </div>
      </div>

      {/* Présentation des 6 Produits NTACE */}
      <section className="py-16 md:py-24 px-6 max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#16120E]/12">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C68B2C]">
              Nos Services Numériques
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-semibold text-[#16120E] [text-wrap:balance]">
              Six créations signatures pour votre image et vos célébrations
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'collections' })}
            className="px-5 py-3 rounded-xl bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Accéder aux 6 catalogues
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {CATEGORIES.map((product, idx) => (
            <motion.article
              key={product.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.26, delay: idx * 0.04 }}
              onClick={() =>
                navigate({ name: 'collection', category: product.id })
              }
              className="group bg-white border border-[#16120E]/10 rounded-2xl overflow-hidden cursor-pointer hover:-translate-y-1 hover:shadow-lg transition-all duration-200 flex flex-col"
            >
              <div className="aspect-[4/3] w-full relative overflow-hidden bg-[#16120E]">
                <img
                  src={product.heroImage}
                  alt={product.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#16120E]/80 via-[#16120E]/15 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[#FAF7F0]">
                  <span className="text-xs font-mono text-[#D4A24E]">
                    0{idx + 1} · {product.shortLabel}
                  </span>
                  <span className="text-xs font-mono tabular-nums">
                    {product.basePriceLabel}
                  </span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="font-display text-2xl font-semibold text-[#16120E]">
                    {product.label}
                  </h3>
                  <p className="text-sm text-[#16120E]/70 leading-relaxed">
                    {product.tagline}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#16120E]/8 flex items-center justify-between text-xs font-semibold text-[#16120E]">
                  <span className="group-hover:text-[#C68B2C] transition-colors">
                    Découvrir les {product.count} exemples
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#C68B2C] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <BantuDivider className="max-w-7xl mx-auto px-6 pb-8" />
    </div>
  );
};
