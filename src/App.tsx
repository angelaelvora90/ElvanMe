import { MessageCircle, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useCallback, useState } from 'react';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { CartEntry } from './components/CatalogSection';
import { ClientSpaceSection } from './components/ClientSpaceSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OrderTrackingSection } from './components/OrderTrackingSection';
import {
  WHATSAPP_BUSINESS_NUMBER,
  WhatsAppWidget,
} from './components/WhatsAppWidget';
import { AuthProvider } from './contexts/AuthContext';
import { RouterProvider, useRouter } from './contexts/RouterContext';
import { CatalogItem } from './data/catalog';
import { CheckoutPage } from './pages/CheckoutPage';
import { CollectionPage } from './pages/CollectionPage';
import { CollectionsHubPage } from './pages/CollectionsHubPage';
import { HomePage } from './pages/HomePage';
import { PacksPage } from './pages/PacksPage';
import { StudioCustomizerPage } from './pages/StudioCustomizerPage';

function NtaceAppContent() {
  const { route, navigate } = useRouter();
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTrackingCode, setActiveTrackingCode] = useState<string | null>(
    null
  );
  const [ordersRefreshSignal, setOrdersRefreshSignal] = useState(0);

  const totalItems = cart.reduce((acc, entry) => acc + entry.quantity, 0);

  const handleToggleFavorite = useCallback((itemId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  }, []);

  const handleAddToCart = useCallback(
    (item: CatalogItem, customText?: string) => {
      setCart((prev) => {
        const existing = prev.find((c) => c.item.id === item.id);
        if (existing) {
          return prev.map((c) =>
            c.item.id === item.id
              ? {
                  ...c,
                  quantity: c.quantity + 1,
                  customText: customText || c.customText,
                }
              : c
          );
        }
        return [
          ...prev,
          { item, quantity: 1, customText: customText || '' },
        ];
      });
    },
    []
  );

  const handleAddBundle = useCallback((items: CatalogItem[], packTitle: string) => {
    setCart((prev) => {
      let next = [...prev];
      for (const item of items) {
        const existing = next.find((c) => c.item.id === item.id);
        if (existing) {
          next = next.map((c) =>
            c.item.id === item.id
              ? { ...c, quantity: c.quantity + 1 }
              : c
          );
        } else {
          next.push({ item, quantity: 1, customText: packTitle });
        }
      }
      return next;
    });
  }, []);

  const handleUpdateQty = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.item.id === productId
            ? { ...c, quantity: Math.max(0, c.quantity + delta) }
            : c
        )
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((productId: string) => {
    setCart((prev) => prev.filter((c) => c.item.id !== productId));
  }, []);

  const handleSelectOrderToTrack = (code: string) => {
    setActiveTrackingCode(code);
    navigate({ name: 'suivi', code });
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#16120E] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FAF7F0]/95 backdrop-blur-md border-b border-[#16120E]/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="font-display text-2xl font-bold tracking-tight text-[#16120E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            NTACE
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#16120E]/75">
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className={`hover:text-[#16120E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.name === 'home' ? 'text-[#16120E] underline underline-offset-8 decoration-[#C68B2C]' : ''
              }`}
            >
              Accueil
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'collections' })}
              className={`hover:text-[#16120E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.name === 'collections' ||
                route.name === 'collection' ||
                route.name === 'atelier'
                  ? 'text-[#16120E] underline underline-offset-8 decoration-[#C68B2C]'
                  : ''
              }`}
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'packs' })}
              className={`hover:text-[#16120E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.name === 'packs'
                  ? 'text-[#16120E] underline underline-offset-8 decoration-[#C68B2C]'
                  : ''
              }`}
            >
              Packs & Galerie
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'suivi' })}
              className={`hover:text-[#16120E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.name === 'suivi' ? 'text-[#16120E] underline underline-offset-8 decoration-[#C68B2C]' : ''
              }`}
            >
              Suivi
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'espace-client' })}
              className={`hover:text-[#16120E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route.name === 'espace-client' ? 'text-[#16120E] underline underline-offset-8 decoration-[#C68B2C]' : ''
              }`}
            >
              Espace Client
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                if (totalItems > 0) {
                  setDrawerOpen(true);
                } else {
                  navigate({ name: 'paiement' });
                }
              }}
              className="px-4 py-2 rounded-lg bg-[#16120E] text-[#FAF7F0] text-xs font-semibold hover:bg-[#C68B2C] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>
                {totalItems > 0 ? `Panier · ${totalItems}` : 'Commander'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Secondary Quick Nav Bar (compact, below 15% cap) */}
      <div className="md:hidden border-b border-[#16120E]/10 bg-[#FAF7F0] px-4 py-2 flex items-center gap-3 overflow-x-auto text-xs font-medium">
        <button
          onClick={() => navigate({ name: 'home' })}
          className="whitespace-nowrap shrink-0 px-2 py-1"
        >
          Accueil
        </button>
        <button
          onClick={() => navigate({ name: 'collections' })}
          className="whitespace-nowrap shrink-0 px-2 py-1"
        >
          Collections
        </button>
        <button
          onClick={() => navigate({ name: 'packs' })}
          className="whitespace-nowrap shrink-0 px-2 py-1"
        >
          Packs
        </button>
        <button
          onClick={() => navigate({ name: 'suivi' })}
          className="whitespace-nowrap shrink-0 px-2 py-1"
        >
          Suivi
        </button>
        <button
          onClick={() => navigate({ name: 'espace-client' })}
          className="whitespace-nowrap shrink-0 px-2 py-1"
        >
          Espace Client
        </button>
      </div>

      {/* Multi-Page Route Viewport */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={
              route.name === 'collection'
                ? `col-${route.category}`
                : route.name === 'atelier'
                  ? `at-${route.itemId}`
                  : route.name
            }
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {route.name === 'home' && <HomePage />}

            {route.name === 'collections' && <CollectionsHubPage />}

            {route.name === 'packs' && (
              <PacksPage onAddBundle={handleAddBundle} />
            )}

            {route.name === 'collection' && (
              <CollectionPage
                category={route.category}
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
                onAddToCart={(item, text) => {
                  handleAddToCart(item, text);
                  setDrawerOpen(true);
                }}
              />
            )}

            {route.name === 'atelier' && (
              <StudioCustomizerPage
                itemId={route.itemId}
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
                onAddToCart={handleAddToCart}
              />
            )}

            {route.name === 'suivi' && (
              <OrderTrackingSection
                initialTrackingCode={route.code || activeTrackingCode}
              />
            )}

            {route.name === 'espace-client' && (
              <ClientSpaceSection
                initialTab={route.tab}
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
                onOpenItemInStudio={(id) =>
                  navigate({ name: 'atelier', itemId: id })
                }
                onSelectOrderToTrack={handleSelectOrderToTrack}
                refreshSignal={ordersRefreshSignal}
              />
            )}

            {route.name === 'paiement' && (
              <CheckoutPage
                cart={cart}
                onUpdateQty={handleUpdateQty}
                onRemoveItem={handleRemoveItem}
                onClearCart={() => setCart([])}
                onOrderCreated={(code) => {
                  setActiveTrackingCode(code);
                  setOrdersRefreshSignal((n) => n + 1);
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Editorial Footer */}
      <footer className="bg-[#16120E] text-[#FAF7F0] border-t border-[#FAF7F0]/12 py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 space-y-2">
            <p className="font-display text-3xl font-semibold">NTACE</p>
            <p className="text-sm text-[#FAF7F0]/70 max-w-md">
              « L’élégance ancestrale Bantu, ciselée pour l’ère numérique. »
              Créations digitales d’excellence au Cameroun et pour la diaspora.
            </p>
          </div>

          <div className="md:col-span-4 flex flex-wrap gap-4 text-xs text-[#FAF7F0]/75">
            <button
              onClick={() => navigate({ name: 'collection', category: 'logo' })}
              className="hover:text-[#D4A24E] cursor-pointer"
            >
              Logos
            </button>
            <button
              onClick={() =>
                navigate({ name: 'collection', category: 'banniere' })
              }
              className="hover:text-[#D4A24E] cursor-pointer"
            >
              Bannières
            </button>
            <button
              onClick={() =>
                navigate({ name: 'collection', category: 'flyers' })
              }
              className="hover:text-[#D4A24E] cursor-pointer"
            >
              Flyers
            </button>
            <button
              onClick={() =>
                navigate({ name: 'collection', category: 'cv_gratuit' })
              }
              className="hover:text-[#D4A24E] cursor-pointer"
            >
              CV Gratuits
            </button>
            <button
              onClick={() =>
                navigate({ name: 'collection', category: 'carte_voeux' })
              }
              className="hover:text-[#D4A24E] cursor-pointer"
            >
              Cartes de Vœux
            </button>
            <button
              onClick={() =>
                navigate({ name: 'collection', category: 'carte_invitation' })
              }
              className="hover:text-[#D4A24E] cursor-pointer"
            >
              Invitations
            </button>
          </div>

          <div className="md:col-span-3 flex flex-col md:items-end gap-3 text-sm">
            <a
              href={`https://wa.me/${WHATSAPP_BUSINESS_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-lg bg-[#133126] text-white text-xs font-semibold hover:bg-[#1b4636] inline-flex items-center gap-2 w-fit"
            >
              <MessageCircle className="w-4 h-4 text-[#D4A24E]" />
              WhatsApp · +237 653 660 293
            </a>
            <span className="text-xs text-[#FAF7F0]/55">
              © {new Date().getFullYear()} NTACE · Cameroun
            </span>
          </div>
        </div>
      </footer>

      <CartCheckoutDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        onOrderCreated={(code) => {
          setActiveTrackingCode(code);
          setOrdersRefreshSignal((n) => n + 1);
          navigate({ name: 'suivi', code });
        }}
      />

      <WhatsAppWidget />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <RouterProvider>
          <NtaceAppContent />
        </RouterProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
