const { createCheckoutSession } = require('../services/stripeService');
const { scrapeSingleSeller } = require('../services/scraperService');
const logger = require('../utils/logger');

async function previewScrape(req, res) {
  const { email, website_url } = req.body;
  const pool = req.db;

  try {
    // Check if email already exists
    const existingCheck = await pool.query("SELECT id FROM sellers WHERE email = $1", [email]);
    if (existingCheck.rows.length > 0) {
      return res.status(400).json({ error: 'This email is already registered.' });
    }

    // Create a preview seller (not yet paid)
    const insertResult = await pool.query(
      `INSERT INTO sellers (email, website_url, subscription_status)
       VALUES ($1, $2, 'scraping') RETURNING id`,
      [email, website_url]
    );
    const sellerId = insertResult.rows[0].id;

    // Start scraping asynchronously
    scrapeSingleSeller(sellerId).catch(err => {
      logger.error(`Failed to scrape seller ${sellerId}:`, err.message || err);
    });

    res.json({
      sellerId,
    });
  } catch (err) {
    logger.error('Preview scrape error:', err);
    if (err.code === '23505') { // unique violation
      return res.status(400).json({ error: 'This email is already registered.' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function registerSeller(req, res) {
  const { email, website_url } = req.body;
  const pool = req.db;

  try {
    const insertResult = await pool.query(
      `INSERT INTO sellers (email, website_url, subscription_status)
       VALUES ($1, $2, 'scraping') RETURNING id`,
      [email, website_url]
    );
    const sellerId = insertResult.rows[0].id;

    // Start scraping asynchronously
    scrapeSingleSeller(sellerId).catch(err => {
      logger.error(`Failed to scrape seller ${sellerId}:`, err.message || err);
    });

    res.json({
      sellerId,
    });
  } catch (err) {
    logger.error('Seller registration error:', err);
    if (err.code === '23505') { // unique violation
      return res.status(400).json({ error: 'Email already registered' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getPreview(req, res) {
  const { id } = req.params;
  const pool = req.db;

  try {
    const sellerResult = await pool.query("SELECT subscription_status FROM sellers WHERE id = $1", [id]);
    if (sellerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Seller not found' });
    }

    const status = sellerResult.rows[0].subscription_status;
    if (status === 'scraping') {
      return res.json({ status: 'scraping', products: [] });
    }
    if (status === 'scraping_failed') {
      return res.json({ status: 'failed', products: [], error: 'Scraping failed. Please check your website URL.' });
    }

    const productsResult = await pool.query(
      "SELECT title, image_url, product_url, tags FROM products WHERE seller_id = $1 AND status = 'pending_approval'",
      [id]
    );

    res.json({
      status,
      products: productsResult.rows,
    });
  } catch (err) {
    logger.error('Get preview error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function approveSeller(req, res) {
  const { id } = req.params;
  const pool = req.db;

  try {
    const sellerResult = await pool.query("SELECT email FROM sellers WHERE id = $1", [id]);
    if (sellerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Seller not found' });
    }

    const email = sellerResult.rows[0].email;

    // Create checkout session (don't activate yet - wait for webhook)
    const session = await createCheckoutSession(id, email);

    res.json({
      checkoutUrl: session.url,
    });
  } catch (err) {
    logger.error('Approve seller error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function activateSeller(req, res) {
  const { id } = req.params;
  const pool = req.db;

  try {
    const sellerResult = await pool.query("SELECT subscription_status FROM sellers WHERE id = $1", [id]);
    if (sellerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Seller not found' });
    }

    const currentStatus = sellerResult.rows[0].subscription_status;
    if (currentStatus === 'active') {
      return res.json({ message: 'Seller is already active' });
    }
    if (currentStatus !== 'preview_ready') {
      return res.status(400).json({ error: 'Seller is not in preview_ready status' });
    }

    // Activate Seller
    await pool.query(
      'UPDATE sellers SET subscription_status = $1 WHERE id = $2',
      ['active', id]
    );

    // Activate Products (Move from pending_approval to active)
    await pool.query(
      "UPDATE products SET status = 'active' WHERE seller_id = $1 AND status = 'pending_approval'",
      [id]
    );

    res.json({ message: 'Seller activated successfully' });
  } catch (err) {
    logger.error('Activate seller error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { registerSeller, previewScrape, getPreview, approveSeller, activateSeller };