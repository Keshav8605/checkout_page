import { AnyProductId, PRODUCTS, DUMMY_PRODUCTS } from '../domain/products';
import { formatCents, formatProductPrice } from '../domain/money';
import { NotebookIcon, MugIcon } from './Icons';

interface ProductListProps {
  onAdd: (productId: AnyProductId) => void;
  disabled?: boolean;
}

const PRODUCT_SUBTITLES: Record<string, string> = {
  notebook: 'Hardcover, ruled · 192 pages',
  mug: 'Ceramic, 350ml · Matte finish',
};

export function ProductList({ onAdd, disabled }: ProductListProps) {
  return (
    <div className="product-showcase-container">
      {/* 1. Featured Dummy Products (Electronics with Real Images & Rates) */}
      <section className="product-list-card featured-products-card" aria-labelledby="featured-heading">
        <div className="card-header-row">
          <div>
            <div className="badge-featured">Featured Products</div>
            <h2 id="featured-heading" className="section-title">Trending Electronics</h2>
            <p className="section-subtitle">Real-time studio preview with live prices</p>
          </div>
        </div>

        <div className="products-grid dummy-products-grid">
          {DUMMY_PRODUCTS.map((product) => (
            <div key={product.id} className="product-card dummy-product-card">
              <div className="product-image-wrapper">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="product-card-img"
                  loading="lazy"
                />
              </div>
              <div className="product-info">
                <div className="product-header-line">
                  <h3 className="product-name">{product.name}</h3>
                  <span className="product-price highlight-price">{formatProductPrice(product)}</span>
                </div>
                <p className="product-description">{product.subtitle}</p>
              </div>
              <button
                type="button"
                className="btn btn-add-product"
                disabled={disabled}
                onClick={() => onAdd(product.id)}
              >
                Add {product.name} to cart
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Store Catalog (Quick Add for E2E Test Contract) */}
      <section className="product-list-card catalog-compact-card" aria-labelledby="products-heading">
        <div className="card-header-row">
          <div>
            <h3 id="products-heading" className="section-title text-sm">Everyday Essentials</h3>
            <p className="section-subtitle">Standard checkout catalog</p>
          </div>
        </div>

        <div className="products-grid compact-grid">
          {PRODUCTS.map((product) => (
            <div key={product.id} className="product-card compact-product-card">
              <div className="product-visual compact-visual">
                {product.id === 'notebook' ? <NotebookIcon /> : <MugIcon />}
              </div>
              <div className="product-info">
                <div className="product-header-line">
                  <h4 className="product-name">{product.name}</h4>
                  <span className="product-price">{formatCents(product.priceCents)}</span>
                </div>
                <p className="product-description">{PRODUCT_SUBTITLES[product.id]}</p>
              </div>
              <button
                type="button"
                className="btn btn-add-product btn-compact"
                disabled={disabled}
                onClick={() => onAdd(product.id)}
              >
                Add {product.name} to cart
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
