const logger = require('../utils/logger');
const { scrapeSingleSeller } = require('../services/scraperService');
const { createCheckoutSession } = require('../services/stripeService');

async function getProducts(req, res) {
  const pool = req.db;
  try {
    const result = await pool.query(`
      SELECT p.id, p.title, p.image_url, p.product_url, p.tags, s.website_url as seller_website
      FROM products p
      JOIN sellers s ON p.seller_id = s.id
      WHERE s.subscription_status = 'active' AND p.status = 'active'
      ORDER BY p.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    logger.error('Error fetching products:', err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function getPreviewProducts(req, res) {
  const pool = req.db;
  const { sellerId } = req.params;
  try {
    const result = await pool.query(`
      SELECT id, title, image_url, product_url, tags, status
      FROM products
      WHERE seller_id = $1 AND status = 'pending_approval'
      ORDER BY id DESC
    `, [sellerId]);
    res.json(result.rows);
  } catch (err) {
    logger.error(`Error fetching preview products for seller ${sellerId}:`, err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function triggerScrape(req, res) {
  const { sellerId } = req.params;
  try {
    // This is async, we start it and return
    scrapeSingleSeller(sellerId)
      .then(() => logger.info(`Scrape finished for ${sellerId}`))
      .catch(err => logger.error(`Scrape failed for ${sellerId}:`, err));
    
    res.json({ message: 'Scraping started. Please check back in a few moments.' });
  } catch (err) {
    logger.error(`Error triggering scrape for ${sellerId}:`, err);
    res.status(500).json({ error: 'Failed to start scraping' });
  }
}

async function approvePreview(req, res) {
  const pool = req.db;
  const { sellerId } = req.params;
  const { email } = req.body; // Needed for Stripe

  try {
    // Check if there are pending products
    const checkResult = await pool.query(
      "SELECT id FROM products WHERE seller_id = $1 AND status = 'pending_approval' LIMIT 1",
      [sellerId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(400).json({ error: 'No pending products found for approval.' });
    }

    // Scrape the seller's website and fetch the product images
    await scrapeSingleSeller(sellerId);

    // Create Stripe Checkout Session
    const session = await createCheckoutSession(sellerId, email);

    res.json({ url: session.url });
  } catch (err) {
    logger.error(`Error approving preview for seller ${sellerId}:`, err);
    res.status(500).json({ error: 'Failed to create payment session' });
  }
}

async function rejectPreview(req, res) {
  const { sellerId } = req.params;
  try {
    // Re-scrape: this clears the pending ones and tries again
    await scrapeSingleSeller(sellerId);
    res.json({ message: 'Re-scraping completed. Refresh your preview.' });
  } catch (err) {
    logger.error(`Error rejecting/re-scraping for seller ${sellerId}:`, err);
    res.status(500).json({ error: 'Failed to re-scrape' });
  }
}

module.exports = { 
  getProducts, 
  getPreviewProducts, 
  triggerScrape, 
  approvePreview, 
  rejectPreview 
};
