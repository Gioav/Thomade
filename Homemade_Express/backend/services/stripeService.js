const config = require('../config');
const stripe = require('stripe')(config.stripe.secretKey);

async function createCheckoutSession(sellerId, email) {
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'eur',
          product_data: {
            name: 'Monthly Seller Subscription',
          },
          unit_amount: 100, // €1.00
          recurring: { interval: 'month' },
        },
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: `${config.frontendUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.frontendUrl}/register`,
    client_reference_id: sellerId.toString(),
    customer_email: email,
  });
  return session;
}

async function getSessionInfo(sessionId) {
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  return {
    sellerId: session.client_reference_id,
    customerId: session.customer,
    status: session.payment_status,
  };
}

module.exports = { createCheckoutSession, getSessionInfo };