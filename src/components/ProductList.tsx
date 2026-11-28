import { ProductId, PRODUCTS } from '../domain/products';
import { formatCents } from '../domain/money';

interface ProductListProps {
  onAdd: (productId: ProductId) => void;
  disabled?: boolean;
}

export function ProductList({ onAdd, disabled }: ProductListProps) {
  return (
    <section className="product-list" aria-labelledby="products-heading">
      <h2 id="products-heading">Products</h2>
      <div className="products-grid">
        {PRODUCTS.map((product) => (
          <div key={product.id} className="product-card">
            <div className="product-details">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-price">{formatCents(product.priceCents)}</p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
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
