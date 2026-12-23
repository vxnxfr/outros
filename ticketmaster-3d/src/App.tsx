import { useCallback, useMemo, useRef, useState } from 'react';
import type { CartItem, EventCategory } from './types/ticketmaster';
import { EVENTS, VENUES } from './data/events';
import { Header } from './components/Header';
import { ConcertHero } from './components/ConcertHero';
import { EventCatalog } from './components/EventCatalog';
import { StadiumExperience3D } from './components/StadiumExperience3D';
import { VenueMaqueteModal } from './components/VenueMaqueteModal';
import { CheckoutModal } from './components/CheckoutModal';

export function App() {
  const [activeCategory, setActiveCategory] = useState<EventCategory | 'Todos'>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('Todas');
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [activeVenueMaqueteId, setActiveVenueMaqueteId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const venuesSectionRef = useRef<HTMLElement | null>(null);

  const cities = useMemo(() => {
    const set = new Set<string>();
    Object.values(VENUES).forEach((v) => set.add(v.city));
    return Array.from(set).sort();
  }, []);

  const featuredEvents = useMemo(() => EVENTS.filter((e) => e.featured), []);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EVENTS.filter((ev) => {
      if (activeCategory !== 'Todos' && ev.category !== activeCategory) return false;
      const venue = VENUES[ev.venueId];
      if (selectedCity !== 'Todas' && venue?.city !== selectedCity) return false;
      if (q) {
        const hay = `${ev.title} ${ev.artist} ${venue?.name ?? ''} ${venue?.city ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeCategory, searchQuery, selectedCity]);

  const activeEvent = useMemo(
    () => EVENTS.find((e) => e.id === activeEventId) ?? null,
    [activeEventId],
  );

  const cartCount = useMemo(() => cart.reduce((acc, it) => acc + it.quantity, 0), [cart]);

  const handleOpenEvent = useCallback((eventId: string) => {
    setActiveEventId(eventId);
  }, []);

  const mergeCartItems = useCallback((incoming: CartItem[]) => {
    setCart((prev) => {
      const next = [...prev];
      incoming.forEach((item) => {
        const idx = next.findIndex((existing) => existing.id === item.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: item.quantity };
        } else {
          next.push(item);
        }
      });
      return next;
    });
  }, []);

  const handleAddAndCheckout = useCallback(
    (incoming: CartItem[]) => {
      mergeCartItems(incoming);
      setActiveEventId(null);
      setIsCheckoutOpen(true);
    },
    [mergeCartItems],
  );

  return (
    <>
      <Header
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCity={selectedCity}
        onCityChange={setSelectedCity}
        cities={cities}
        cartCount={cartCount}
        onOpenCart={() => setIsCheckoutOpen(true)}
        onScrollVenues={() => {
          venuesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
        }}
        onGoTop={() => {
          setActiveCategory('Todos');
          setSelectedCity('Todas');
          setSearchQuery('');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <ConcertHero events={featuredEvents} onOpenEvent={handleOpenEvent} />

      <EventCatalog
        events={filteredEvents}
        onOpenEvent={handleOpenEvent}
        onOpenVenueMaquete={(venueId) => setActiveVenueMaqueteId(venueId)}
        venuesSectionRef={venuesSectionRef}
      />

      <footer className="tm-footer">
        <div className="tm-footer-inner">
          <div>
            <strong style={{ color: '#fff', fontStyle: 'italic', fontSize: '1.1rem' }}>
              ticket<span style={{ color: 'var(--tm-cyan)' }}>master</span>
            </strong>{' '}
            · Experiência imersiva de escolha de setores e assentos em estádios.
          </div>
          <div className="mono" style={{ fontSize: '0.72rem' }}>
            Imagens criadas com Google Flow
          </div>
        </div>
      </footer>

      {activeEvent && (
        <StadiumExperience3D
          event={activeEvent}
          onClose={() => setActiveEventId(null)}
          onAddToCart={mergeCartItems}
          onAddToCartAndCheckout={handleAddAndCheckout}
        />
      )}

      {activeVenueMaqueteId && (
        <VenueMaqueteModal
          venueId={activeVenueMaqueteId}
          onClose={() => setActiveVenueMaqueteId(null)}
          onOpenEvent={handleOpenEvent}
        />
      )}

      {isCheckoutOpen && (
        <CheckoutModal
          items={cart}
          onClose={() => setIsCheckoutOpen(false)}
          onRemoveItem={(id) => setCart((prev) => prev.filter((it) => it.id !== id))}
          onClearCart={() => setCart([])}
        />
      )}
    </>
  );
}
export default App;
