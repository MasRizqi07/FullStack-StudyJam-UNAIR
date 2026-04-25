import { useState } from 'react';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import Header from '../components/Header';
import '../styles/home.css';

function Home() {
  const { products, loading, error, searchProducts } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = searchProducts(searchQuery);

  if (loading) {
    return (
      <div className="home-page">
        <Header onSearch={setSearchQuery} />
        <div className="loading">Loading products...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-page">
        <Header onSearch={setSearchQuery} />
        <div className="error">Error loading products: {error}</div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <Header onSearch={setSearchQuery} />

      <div className="container">
        {searchQuery && (
          <div className="search-results">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found for "{searchQuery}"
          </div>
        )}

        <div className="products-grid">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {filteredProducts.length === 0 && searchQuery && (
          <div className="no-products">
            No products found for "{searchQuery}". Try a different search term.
          </div>
        )}

        {filteredProducts.length === 0 && !searchQuery && (
          <div className="no-products">
            No products available at the moment.
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;