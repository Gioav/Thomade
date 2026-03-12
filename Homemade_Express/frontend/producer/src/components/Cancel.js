import React from 'react';
import { Link } from 'react-router-dom';

const Cancel = () => {
  return (
    <div style={{ textAlign: 'center', padding: '50px', backgroundColor: 'var(--bg-dark)', minHeight: '100vh', color: 'var(--highlight)' }}>
      <h1 style={{ color: '#ff6b6b' }}>❌ Payment Cancelled</h1>
      <p>You cancelled the payment. No charges were made.</p>
      <Link to="/" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Try again</Link>
    </div>
  );
};

export default Cancel;