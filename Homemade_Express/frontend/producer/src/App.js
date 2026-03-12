import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Register from './components/Register';
import Preview from './components/Preview';
import Success from './components/Success';
import Cancel from './components/Cancel';

function App() {
  return (
    <Router>
      <nav style={{ padding: '10px', borderBottom: '1px solid var(--secondary-dark)', backgroundColor: 'var(--secondary-dark)' }}>
        <Link to="/" style={{ color: 'var(--highlight)', textDecoration: 'none' }}>Register</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/preview/:sellerId" element={<Preview />} />
        <Route path="/success" element={<Success />} />
        <Route path="/cancel" element={<Cancel />} />
      </Routes>
    </Router>
  );
}

export default App;