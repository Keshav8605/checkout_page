import { ProductId, PRODUCTS } from '../domain/products';
import { formatCents } from '../domain/money';
import { NotebookIcon, MugIcon } from './Icons';

interface ProductListProps {
  onAdd: (productId: ProductId) => void;
  disabled?: boolean;
}

const PRODUCT_SUBTITLES: Record<ProductId, string> = {
  notebook: 'Hardcover, ruled · 192 pages',
  mug: 'Ceramic, 350ml · Matte finish',
};

export function ProductList({ onAdd, disabled }: ProductListProps) {
  return (
    <section className="product-list-card" aria-labelledby="products-heading">
      <div className="card-header-row">
        <div>
          <h2 id="products-heading" className="section-title">Available Products</h2>
          <p className="section-subtitle">Add items to your cart to begin checkout.</p>
        </div>
      </div>

      <div className="products-grid">
        {PRODUCTS.map((product) => (
          <div key={product.id} className="product-card">
            <div className="product-visual">
              {product.id === 'notebook' ? <NotebookIcon /> : <MugIcon />}
            </div>
            <div className="product-info">
              <div className="product-header-line">
                <h3 className="product-name">{product.name}</h3>
                <span className="product-price">{formatCents(product.priceCents)}</span>
              </div>
              <p className="product-description">{PRODUCT_SUBTITLES[product.id]}</p>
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
  );
}
