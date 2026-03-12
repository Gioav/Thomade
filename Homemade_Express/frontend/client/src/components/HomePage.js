import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from './ProductCard';

const API_URL = process.env.REACT_APP_API_URL;

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(`${API_URL}/products`);
        setProducts(response.data);
      } catch (err) {
        setError('Failed to load products. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Get all unique tags from products
  const allTags = [...new Set(products.flatMap(product => product.tags || []))].sort();

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = !selectedTag || (product.tags && product.tags.includes(selectedTag));
    return matchesSearch && matchesTag;
  });

  if (loading) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '60px 40px',
        backgroundColor: 'var(--bg-dark)',
        minHeight: '100vh',
        color: 'var(--text)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{ fontSize: '64px', margin: '0 0 30px 0', animation: 'spin 2s linear infinite' }}>⏳</div>
        <h2 style={{ color: 'var(--primary)', fontSize: '2.2rem', margin: '0 0 15px 0' }}>Loading Products...</h2>
        <p style={{ fontSize: '1.1rem', margin: '0 0 20px 0', color: 'var(--highlight)' }}>Finding the best handmade goods for you</p>
        <div style={{ width: '300px', height: '4px', backgroundColor: 'var(--accent)', borderRadius: '2px', overflow: 'hidden', margin: '20px 0' }}>
          <div style={{ height: '100%', backgroundColor: 'var(--primary)', animation: 'progress 1.5s ease-in-out infinite', width: '30%' }}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '60px 40px',
        backgroundColor: 'var(--bg-dark)',
        minHeight: '100vh',
        color: 'var(--text)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{ fontSize: '64px', margin: '0 0 30px 0' }}>⚠️</div>
        <h2 style={{ color: '#ff6b6b', fontSize: '2.2rem', margin: '0 0 15px 0' }}>Oops! Something went wrong</h2>
        <p style={{ fontSize: '1rem', margin: '0 0 30px 0', color: 'var(--highlight)', maxWidth: '500px' }}>{error}</p>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '14px 28px',
            backgroundColor: 'var(--primary)',
            color: 'white',
            border: 'none',
            borderRadius: '25px',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '1rem',
            boxShadow: '0 4px 15px var(--shadow)',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
          onMouseOver={(e) => {
            e.target.style.transform = 'scale(1.05)';
            e.target.style.boxShadow = '0 6px 20px var(--shadow)';
          }}
          onMouseOut={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = '0 4px 15px var(--shadow)';
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: 'var(--bg-dark)', minHeight: '100vh', color: 'var(--text)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
        {/* Hero Section */}
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <h1 style={{ color: 'var(--primary)', fontSize: '3rem', margin: '0 0 15px 0' }}>Discover Handmade Treasures</h1>
          <p style={{ fontSize: '1.3rem', color: 'var(--highlight)', margin: '0 0 10px 0' }}>
            Support local artisans and find unique, one-of-a-kind products
          </p>
          <p style={{ fontSize: '1rem', color: 'var(--text)', opacity: 0.8, margin: '0' }}>
            From clothing to crafts, books to jewelry - explore our curated collection
          </p>
        </div>

        {/* Search and Filter Section */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          padding: '30px',
          borderRadius: '20px',
          marginBottom: '40px',
          border: '2px solid var(--accent)',
          boxShadow: '0 8px 25px var(--shadow)'
        }}>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '20px',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <div style={{ flex: '1', minWidth: '250px' }}>
              <input
                type="text"
                placeholder="🔍 Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  padding: '15px 20px',
                  width: '100%',
                  fontSize: '16px',
                  backgroundColor: 'var(--bg-dark)',
                  color: 'var(--text)',
                  border: '2px solid var(--accent)',
                  borderRadius: '25px',
                  outline: 'none',
                  transition: 'border-color 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--accent)'}
              />
            </div>
            <div style={{ flex: '1', minWidth: '200px' }}>
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                style={{
                  padding: '15px 20px',
                  width: '100%',
                  fontSize: '16px',
                  backgroundColor: 'var(--bg-dark)',
                  color: 'var(--text)',
                  border: '2px solid var(--accent)',
                  borderRadius: '25px',
                  outline: 'none',
                  cursor: 'pointer',
                  transition: 'border-color 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--accent)'}
              >
                <option value="">🏷️ All Categories</option>
                {allTags.map(tag => (
                  <option key={tag} value={tag}>{tag.charAt(0).toUpperCase() + tag.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results Section */}
        {filteredProducts.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: 'var(--bg-card)',
            borderRadius: '20px',
            border: '2px solid var(--accent)'
          }}>
            <div style={{ fontSize: '64px', margin: '0 0 20px 0' }}>🔍</div>
            <h3 style={{ color: 'var(--highlight)', margin: '0 0 10px 0' }}>No products found</h3>
            <p style={{ color: 'var(--text)', opacity: 0.8, margin: '0' }}>
              Try adjusting your search terms or browse all categories
            </p>
          </div>
        ) : (
          <>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '30px'
            }}>
              <h2 style={{ color: 'var(--primary)', margin: '0' }}>
                {searchTerm || selectedTag ? 'Search Results' : 'Featured Products'}
              </h2>
              <span style={{
                color: 'var(--text)',
                opacity: 0.7,
                fontSize: '0.9rem'
              }}>
                {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
              </span>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '25px',
              justifyContent: 'center',
            }}>
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default HomePage;