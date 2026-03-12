const config = require('../config');
const stripe = require('stripe')(config.stripe.secretKey);
const logger = require('../utils/logger');

module.exports = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  // Verify webhook signature
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, config.stripe.webhookSecret);
  } catch (err) {
    logger.error(`Webhook signature verification failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  const pool = req.db;

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const sellerId = session.client_reference_id;
        const customerId = session.customer;

        logger.info(`Webhook: checkout.session.completed - sellerId: ${sellerId}, customerId: ${customerId}`);

        if (!sellerId || !customerId) {
          logger.error('Missing sellerId or customerId in checkout.session.completed');
          break;
        }

        const sellerCheck = await pool.query('SELECT id, email, subscription_status FROM sellers WHERE id = $1', [sellerId]);
        if (sellerCheck.rows.length === 0) {
          logger.error(`Seller ${sellerId} not found – ignoring.`);
          break;
        }

        logger.info(`Current seller status: ${sellerCheck.rows[0].subscription_status}`);

        // Activate Seller
        const updateResult = await pool.query(
          'UPDATE sellers SET subscription_status = $1, stripe_customer_id = $2 WHERE id = $3',
          ['active', customerId, sellerId]
        );
        logger.info(`Updated seller status. Rows affected: ${updateResult.rowCount}`);

        // Activate Products (Move from pending_approval to active)
        const productResult = await pool.query(
          "UPDATE products SET status = 'active' WHERE seller_id = $1 AND status = 'pending_approval'",
          [sellerId]
        );
        logger.info(`Updated products. Rows affected: ${productResult.rowCount}`);

        logger.info(`Seller ${sellerId} activated and products moved to active status after successful payment.`);
        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object;
        const customerId = invoice.customer;

        if (!customerId) {
          logger.error('Missing customerId in invoice.paid');
          break;
        }

        const sellerCheck = await pool.query('SELECT id FROM sellers WHERE stripe_customer_id = $1', [customerId]);
        if (sellerCheck.rows.length === 0) {
          logger.warn(`No seller found with customer ID ${customerId} – ignoring event.`);
          break;
        }

        await pool.query(
          'UPDATE sellers SET subscription_status = $1 WHERE stripe_customer_id = $2',
          ['active', customerId]
        );
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const customerId = subscription.customer;

        if (!customerId) {
          logger.error('Missing customerId in customer.subscription.deleted');
          break;
        }

        const sellerCheck = await pool.query('SELECT id FROM sellers WHERE stripe_customer_id = $1', [customerId]);
        if (sellerCheck.rows.length === 0) {
          logger.warn(`No seller found with customer ID ${customerId} – ignoring event.`);
          break;
        }

        await pool.query(
          'UPDATE sellers SET subscription_status = $1 WHERE stripe_customer_id = $2',
          ['canceled', customerId]
        );
        
        // Optionally deactivate products if subscription is canceled
        await pool.query(
          "UPDATE products SET status = 'inactive' WHERE seller_id = (SELECT id FROM sellers WHERE stripe_customer_id = $1)",
          [customerId]
        );

        logger.info(`Seller with customer ID ${customerId} canceled subscription. Products deactivated.`);
        break;
      }

      default:
        logger.debug(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (err) {
    logger.error('Webhook processing error:', err);
    res.status(500).json({ received: false, error: 'Internal server error' });
  }
};
