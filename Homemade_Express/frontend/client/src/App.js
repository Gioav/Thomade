import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import HomePage from './components/HomePage';

function App() {
  return (
    <Router>
      <nav style={{
        padding: '20px 40px',
        backgroundColor: 'var(--bg-card)',
        borderBottom: '2px solid var(--accent)',
        boxShadow: '0 2px 10px var(--shadow)'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Link to="/" style={{
            color: 'var(--primary)',
            textDecoration: 'none',
            fontSize: '1.8rem',
            fontWeight: 'bold'
          }}>
            🏠 Homemade Goods
          </Link>
          <div style={{ fontSize: '0.9rem', color: 'var(--text)', opacity: 0.8 }}>
            Discover unique handmade products
          </div>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </Router>
  );
}

export default App;