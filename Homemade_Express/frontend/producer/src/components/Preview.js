import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL;

const Preview = () => {
  const { sellerId } = useParams();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchPreview = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/sellers/${sellerId}/preview`);
      setStatus(response.data.status);
      setProducts(response.data.products);
    } catch (err) {
      setError('Failed to load preview');
      console.error(err);
    }
  }, [sellerId]);

  useEffect(() => {
    fetchPreview();
  }, [fetchPreview]);

  // Poll for updates while scraping
  useEffect(() => {
    if (status !== 'scraping') return;

    const interval = setInterval(() => {
      fetchPreview();
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [status, fetchPreview]);

  const handleApprove = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_URL}/sellers/${sellerId}/approve`);
      window.location.href = response.data.checkoutUrl;
    } catch (err) {
      setError('Failed to proceed to payment');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || status === 'scraping') {
    return (
      <div style={{ textAlign: 'center', padding: '60px 40px', backgroundColor: 'var(--bg-dark)', minHeight: '100vh', color: 'var(--text)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ fontSize: '64px', margin: '0 0 30px 0', animation: 'spin 2s linear infinite' }}>⏳</div>
        <h2 style={{ color: 'var(--primary)', fontSize: '2.2rem', margin: '0 0 15px 0' }}>Finding Your Products...</h2>
        <p style={{ fontSize: '1.1rem', margin: '0 0 20px 0', color: 'var(--highlight)' }}>We're scanning your website to collect your products</p>
        <div style={{ width: '300px', height: '4px', backgroundColor: 'var(--accent)', borderRadius: '2px', overflow: 'hidden', margin: '20px 0' }}>
          <div style={{ height: '100%', backgroundColor: 'var(--primary)', animation: 'progress 1.5s ease-in-out infinite', width: '30%' }}></div>
        </div>
        <p style={{ fontSize: '0.95rem', color: 'var(--text)', opacity: 0.7 }}>This typically takes 30-60 seconds</p>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div style={{ textAlign: 'center', padding: '60px 40px', backgroundColor: 'var(--bg-dark)', minHeight: '100vh', color: 'var(--text)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ fontSize: '64px', margin: '0 0 30px 0' }}>⚠️</div>
        <h2 style={{ color: '#ff6b6b', fontSize: '2.2rem', margin: '0 0 15px 0' }}>We Couldn't Find Your Products</h2>
        <p style={{ fontSize: '1rem', margin: '0 0 30px 0', color: 'var(--highlight)', maxWidth: '500px' }}>{error || 'Please verify your website URL is correct and publicly accessible, then try again.'}</p>
        <button
          onClick={() => window.location.href = '/'}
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
          ← Go Back & Try Again
        </button>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: 'var(--bg-dark)', minHeight: '100vh', color: 'var(--text)' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 20px' }}>
        {/* Header Section */}
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <h1 style={{ color: 'var(--primary)', fontSize: '3rem', margin: '0 0 15px 0' }}>✓ Success!</h1>
          <p style={{ fontSize: '1.3rem', color: 'var(--highlight)', margin: '0 0 10px 0' }}>We found <strong>{products.length} product{products.length !== 1 ? 's' : ''}</strong> on your site</p>
          <p style={{ fontSize: '1rem', color: 'var(--text)', opacity: 0.8, margin: '0' }}>Preview them below and confirm to get started</p>
        </div>

        {error && <div style={{ color: '#ff6b6b', marginBottom: '30px', textAlign: 'center', backgroundColor: '#2d1b1b', padding: '15px', borderRadius: '15px', fontSize: '1rem' }}>{error}</div>}

        {products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: 'var(--bg-card)', borderRadius: '20px' }}>
            <p style={{ fontSize: '1.2rem', color: 'var(--highlight)' }}>No products found. Please verify your website URL and try again.</p>
          </div>
        ) : (
          <>
            {/* Products Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px', marginBottom: '50px' }}>
              {products.map((product, index) => (
                <div key={index} style={{ border: '2px solid var(--accent)', padding: '20px', borderRadius: '20px', backgroundColor: 'var(--bg-card)', boxShadow: '0 8px 25px var(--shadow)', transition: 'all 0.3s', cursor: 'pointer', position: 'relative' }}
                     onMouseOver={(e) => {
                       e.currentTarget.style.transform = 'translateY(-8px)';
                       e.currentTarget.style.boxShadow = '0 15px 40px var(--shadow)';
                       e.currentTarget.style.borderColor = 'var(--primary)';
                     }}
                     onMouseOut={(e) => {
                       e.currentTarget.style.transform = 'translateY(0)';
                       e.currentTarget.style.boxShadow = '0 8px 25px var(--shadow)';
                       e.currentTarget.style.borderColor = 'var(--accent)';
                     }}>
                  {/* Product Counter */}
                  <div style={{ position: 'absolute', top: '15px', right: '15px', backgroundColor: 'var(--primary)', color: 'white', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' }}>
                    {index + 1}
                  </div>
                  {/* Product Image */}
                  <img src={product.image_url} alt={product.title} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '15px', marginBottom: '15px' }} />
                  {/* Product Title */}
                  <h3 style={{ fontSize: '18px', margin: '15px 0 10px', color: 'var(--highlight)', fontWeight: 'bold', lineHeight: '1.3' }}>{product.title}</h3>
                  {/* Product Tags */}
                  <div style={{ marginBottom: '15px' }}>
                    {product.tags && product.tags.slice(0, 3).map((tag, i) => (
                      <span key={i} style={{ display: 'inline-block', backgroundColor: 'var(--accent)', color: 'var(--text)', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', marginRight: '6px', marginBottom: '6px' }}>
                        {tag}
                      </span>
                    ))}
                    {product.tags && product.tags.length > 3 && (
                      <span style={{ display: 'inline-block', color: 'var(--text)', opacity: 0.6, fontSize: '12px' }}>+{product.tags.length - 3} more</span>
                    )}
                  </div>
                  {/* View Link */}
                  <a
                    href={product.product_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--text)', fontSize: '14px', textDecoration: 'none', fontWeight: 'bold', display: 'inline-block', padding: '8px 16px', backgroundColor: 'var(--accent)', borderRadius: '20px', transition: 'all 0.3s' }}
                    onMouseOver={(e) => {
                      e.target.style.backgroundColor = 'var(--primary)';
                      e.target.style.color = 'white';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.backgroundColor = 'var(--accent)';
                      e.target.style.color = 'var(--text)';
                    }}
                  >
                    View Product →
                  </a>
                </div>
              ))}
            </div>

            {/* Benefits Section */}
            <div style={{ backgroundColor: 'var(--bg-card)', padding: '40px', borderRadius: '20px', marginBottom: '40px', border: '2px solid var(--accent)' }}>
              <h3 style={{ color: 'var(--primary)', fontSize: '1.3rem', marginTop: '0', marginBottom: '20px' }}>What you'll get:</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span style={{ fontSize: '1.5rem' }}>🌐</span>
                  <div>
                    <strong style={{ color: 'var(--highlight)' }}>Automatic Updates</strong>
                    <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem', opacity: 0.8 }}>Your products sync automatically</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span style={{ fontSize: '1.5rem' }}>📊</span>
                  <div>
                    <strong style={{ color: 'var(--highlight)' }}>Analytics</strong>
                    <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem', opacity: 0.8 }}>Track your sales & reach</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span style={{ fontSize: '1.5rem' }}>🔒</span>
                  <div>
                    <strong style={{ color: 'var(--highlight)' }}>Secure</strong>
                    <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem', opacity: 0.8 }}>Your data is protected</p>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <button
                onClick={handleApprove}
                disabled={loading}
                style={{
                  padding: '18px 50px',
                  backgroundColor: 'var(--primary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '30px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 8px 25px var(--shadow)',
                  transition: 'all 0.3s',
                  opacity: loading ? 0.7 : 1
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'scale(1.05)';
                    e.target.style.boxShadow = '0 12px 35px var(--shadow)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'scale(1)';
                    e.target.style.boxShadow = '0 8px 25px var(--shadow)';
                  }
                }}
              >
                {loading ? '⏳ Processing Payment...' : '✓ Approve & Get Started (€1/month)'}
              </button>
              <p style={{ fontSize: '0.95rem', color: 'var(--text)', opacity: 0.7, margin: '15px 0 0 0' }}>First customer-free, cancel anytime</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Preview;