import { Search, ShoppingBag } from 'lucide-react';
import type { EventCategory } from '../types/ticketmaster';

interface HeaderProps {
  activeCategory: EventCategory | 'Todos';
  onCategoryChange: (cat: EventCategory | 'Todos') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCity: string;
  onCityChange: (city: string) => void;
  cities: string[];
  cartCount: number;
  onOpenCart: () => void;
  onScrollVenues: () => void;
  onGoTop: () => void;
}

const CATEGORIES: (EventCategory | 'Todos')[] = ['Todos', 'Música', 'Festivais', 'Esportes'];

export function Header({
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  selectedCity,
  onCityChange,
  cities,
  cartCount,
  onOpenCart,
  onScrollVenues,
  onGoTop,
}: HeaderProps) {
  return (
    <header className="tm-header">
      <div className="tm-header-inner">
        <button type="button" className="tm-logo-btn" onClick={onGoTop}>
          <span className="tm-logo-wordmark">
            ticket<span>master</span>
          </span>
          <span className="tm-3d-badge">Brasil</span>
        </button>

        <nav className="tm-nav" aria-label="Categorias">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`tm-nav-btn ${activeCategory === cat ? 'is-active' : ''}`}
              onClick={() => onCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
          <button type="button" className="tm-nav-btn" onClick={onScrollVenues}>
            Estádios
          </button>
        </nav>

        <div className="tm-header-tools">
          <div className="tm-search-box">
            <Search size={15} />
            <input
              type="search"
              className="tm-search-input"
              placeholder="Buscar artista, show ou estádio"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          <select
            className="tm-city-select"
            aria-label="Filtrar por cidade"
            value={selectedCity}
            onChange={(e) => onCityChange(e.target.value)}
          >
            <option value="Todas">Todas as cidades</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button type="button" className="tm-cart-btn" onClick={onOpenCart}>
            <ShoppingBag size={16} />
            <span>Carrinho</span>
            {cartCount > 0 && <span className="tm-cart-count">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
