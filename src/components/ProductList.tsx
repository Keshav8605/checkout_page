import { AnyProductId, DUMMY_PRODUCTS } from '../domain/products';
import { formatProductPrice } from '../domain/money';

interface ProductListProps {
  onAdd: (productId: AnyProductId) => void;
  disabled?: boolean;
}

export function ProductList({ onAdd, disabled }: ProductListProps) {
  return (
    <section className="product-list-card featured-products-card" aria-labelledby="products-heading">
      <div className="card-header-row">
        <div>
          <h2 id="products-heading" className="section-title">Available Products</h2>
          <p className="section-subtitle">Select items to add to your cart</p>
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
  );
}
