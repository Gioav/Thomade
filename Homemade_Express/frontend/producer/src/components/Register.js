import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL;

const Register = () => {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_URL}/sellers/preview-scrape`, {
        email,
        website_url: website,
      });
      // Redirect to preview page
      navigate(`/preview/${response.data.sellerId}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to start scraping. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '40px auto', padding: '20px', backgroundColor: 'var(--secondary-dark)', borderRadius: '8px', border: '1px solid var(--accent)' }}>
      <h2 style={{ color: 'var(--primary)' }}>Sell Your Homemade Products</h2>
      <p style={{ color: 'var(--highlight)' }}>€1/month – cancel anytime</p>
      <p style={{ color: 'var(--highlight)', opacity: 0.8, marginBottom: '20px' }}>Enter your details and see a preview of your products before payment.</p>
      {error && <div style={{ color: '#ff6b6b', marginBottom: '15px' }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="email" style={{ display: 'block', marginBottom: '5px', color: 'var(--highlight)' }}>
            Email address
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '10px',
              fontSize: '16px',
              borderRadius: '4px',
              border: '1px solid var(--accent)',
              backgroundColor: 'var(--bg-dark)',
              color: 'var(--highlight)',
              boxSizing: 'border-box',
            }}
          />
        </div>
        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="website" style={{ display: 'block', marginBottom: '5px', color: 'var(--highlight)' }}>
            Your website URL
          </label>
          <input
            type="url"
            id="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            required
            placeholder="https://example.com"
            style={{
              width: '100%',
              padding: '10px',
              fontSize: '16px',
              borderRadius: '4px',
              border: '1px solid var(--accent)',
              backgroundColor: 'var(--bg-dark)',
              color: 'var(--highlight)',
              boxSizing: 'border-box',
            }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            fontSize: '16px',
            backgroundColor: 'var(--primary)',
            color: 'var(--bg-dark)',
            fontWeight: 'bold',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? 'Starting Scraper...' : 'Preview My Products'}
        </button>
      </form>
    </div>
  );
};

export default Register;