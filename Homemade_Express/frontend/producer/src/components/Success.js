import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL;

const Success = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const activateSeller = async () => {
      if (!sessionId) {
        setError('No session ID provided');
        setLoading(false);
        return;
      }

      try {
        // Get session info including payment status
        const sessionResponse = await axios.get(`${API_URL}/sessions/${sessionId}`);
        const { sellerId, status } = sessionResponse.data;

        // Only activate if payment was successful
        if (status === 'paid') {
          await axios.post(`${API_URL}/sellers/${sellerId}/activate`);
        } else {
          setError('Payment was not successful. Please try again.');
        }
        setLoading(false);
      } catch (err) {
        console.error('Failed to activate seller:', err);
        setError('Payment was successful, but there was an issue activating your account. Please contact support.');
        setLoading(false);
      }
    };

    activateSeller();
  }, [sessionId]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', backgroundColor: 'var(--bg-dark)', minHeight: '100vh', color: 'var(--highlight)' }}>
        <h1 style={{ color: 'var(--primary)' }}>Processing your payment...</h1>
        <p>Please wait while we activate your account.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', backgroundColor: 'var(--bg-dark)', minHeight: '100vh', color: 'var(--highlight)' }}>
        <h1 style={{ color: 'var(--primary)' }}>Payment Successful!</h1>
        <p>{error}</p>
        <Link to="/" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Return to home</Link>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', padding: '50px', backgroundColor: 'var(--bg-dark)', minHeight: '100vh', color: 'var(--highlight)' }}>
      <h1 style={{ color: 'var(--primary)' }}>✅ Payment Successful!</h1>
      <p>Your seller account is now active and your products are live!</p>
      <Link to="/" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Register another seller</Link>
    </div>
  );
};

export default Success;