import { OrderlyLogo, SearchIcon, GlobeIcon, CartIcon, UserIcon } from './Icons';

interface NavbarProps {
  cartCount?: number;
}

export function Navbar({ cartCount = 0 }: NavbarProps) {
  return (
    <header className="trosto-navbar" role="banner">
      <div className="navbar-container">
        {/* Brand */}
        <div className="navbar-brand">
          <OrderlyLogo />
          <span className="brand-name">Orderly</span>
        </div>

        {/* Navigation links */}
        <nav className="navbar-nav" aria-label="Main navigation">
          <a href="#home" className="nav-link active">Home</a>
          <a href="#shop" className="nav-link">Shop</a>
          <a href="#collections" className="nav-link">Collections</a>
          <a href="#about" className="nav-link">About</a>
        </nav>

        {/* Search bar */}
        <div className="navbar-search">
          <input
            type="search"
            placeholder="Search for products"
            aria-label="Search products"
            className="search-input"
          />
          <button type="button" aria-label="Search" className="search-button">
            <SearchIcon />
          </button>
        </div>

        {/* Actions */}
        <div className="navbar-actions">
          <button type="button" className="lang-button" aria-label="Language selector">
            <GlobeIcon />
            <span>English</span>
          </button>

          <button type="button" className="cart-badge-button" aria-label="Shopping Cart">
            <CartIcon />
            <span>Cart</span>
            {cartCount > 0 && <span className="cart-count-badge">{cartCount}</span>}
          </button>

          <div className="user-avatar" aria-label="User profile">
            <UserIcon />
          </div>
        </div>
      </div>
    </header>
  );
}
