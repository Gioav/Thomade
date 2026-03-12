const puppeteer = require('puppeteer');
const { setupDatabase } = require('../utils/db');
const logger = require('../utils/logger');
const { tagImage } = require('./aiService');

async function scrapeAllActiveSellers() {
  const pool = setupDatabase();
  try {
    const sellers = await pool.query("SELECT id, website_url FROM sellers WHERE subscription_status = 'active'");
    logger.info(`Starting scheduled scrape for ${sellers.rows.length} active sellers.`);

    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    for (const seller of sellers.rows) {
      try {
        await scrapeSeller(seller, browser, pool);
      } catch (err) {
        logger.error(`Error scraping seller ${seller.id}: ${err.message}`);
      }
    }

    await browser.close();
  } catch (err) {
    logger.error('Scraping service fatal error:', err);
    throw err;
  }
}

async function scrapeSingleSeller(sellerId) {
  const pool = setupDatabase();
  try {
    const sellerResult = await pool.query("SELECT id, website_url FROM sellers WHERE id = $1", [sellerId]);
    if (sellerResult.rows.length === 0) {
      throw new Error(`Seller ${sellerId} not found.`);
    }

    const seller = sellerResult.rows[0];
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
      // Clear previous pending products for this seller before re-scraping
      await pool.query("DELETE FROM products WHERE seller_id = $1 AND status = 'pending_approval'", [sellerId]);
      
      await scrapeSeller(seller, browser, pool);
      
      // Update seller status to preview_ready (not active yet - waiting for payment)
      await pool.query("UPDATE sellers SET subscription_status = 'preview_ready' WHERE id = $1", [sellerId]);
      
      logger.info(`Completed manual scrape for seller ${sellerId}.`);
    } finally {
      await browser.close();
    }
  } catch (err) {
    logger.error(`Manual scraping error for seller ${sellerId}:`, err);
    // Update status to failed
    try {
      await pool.query("UPDATE sellers SET subscription_status = 'scraping_failed' WHERE id = $1", [sellerId]);
    } catch (updateErr) {
      logger.error(`Failed to update status for seller ${sellerId}:`, updateErr);
    }
    throw err;
  }
}

async function scrapeSeller(seller, browser, pool) {
  const page = await browser.newPage();
  const allProducts = [];
  let pageCount = 0;
  const maxPages = 10; // Limit to 10 pages to avoid infinite loops
  
  try {
    let currentUrl = seller.website_url;
    
    while (pageCount < maxPages && currentUrl) {
      pageCount++;
      logger.info(`Scraping page ${pageCount}: ${currentUrl}`);
      
      try {
        await page.goto(currentUrl, { waitUntil: 'networkidle2', timeout: 30000 });
      } catch (navErr) {
        logger.warn(`Failed to navigate to ${currentUrl}: ${navErr.message}`);
        break;
      }

      // Extract products from current page
      const result = await page.evaluate(() => {
        const baseUrl = window.location.origin;
        const items = Array.from(document.querySelectorAll('.product, [class*="product"], .item, .card, article'));
        
        const products = items.map(el => {
          const img = el.querySelector('img');
          const title = el.querySelector('h1, h2, h3, .title, .name, p, a')?.innerText || 'No Title';
          const link = el.querySelector('a')?.href || window.location.href;
          let imgSrc = img?.src || img?.dataset?.src || '';
          
          if (imgSrc && !imgSrc.startsWith('http')) {
            try {
              imgSrc = new URL(imgSrc, baseUrl).href;
            } catch (e) {
              imgSrc = '';
            }
          }
          
          return {
            title: title.trim(),
            image_url: imgSrc,
            product_url: link,
          };
        }).filter(p => p.image_url && p.image_url.startsWith('http'));

        // Look for next page link
        let nextUrl = null;
        const nextButton = document.querySelector('a[rel="next"], .next, [aria-label*="next"]');
        if (nextButton?.href) {
          nextUrl = nextButton.href;
        } else {
          // Fallback: search links for "Next" text
          const allLinks = Array.from(document.querySelectorAll('a'));
          const nextLink = allLinks.find(link => 
            link.textContent.toLowerCase().includes('next') && 
            link.href && 
            !link.textContent.toLowerCase().includes('previous')
          );
          if (nextLink?.href) {
            nextUrl = nextLink.href;
          }
        }

        return { products, nextUrl };
      });

      const pageProducts = result.products;
      logger.info(`Found ${pageProducts.length} products on page ${pageCount}`);

      allProducts.push(...pageProducts);

      // Try to find next page URL
      currentUrl = result.nextUrl;
      if (!currentUrl) {
        // Fallback: try to find common pagination patterns
        const nextLink = await page.evaluate(() => {
          // Common pagination patterns (only valid CSS selectors)
          const selectors = [
            'a.next',
            'a.pagination-next',
            'a[aria-label="Next Page"]',
            '.pagination a:last-child',
            'nav a:last-child'
          ];
          
          for (const selector of selectors) {
            try {
              const el = document.querySelector(selector);
              if (el?.href && el.href !== window.location.href) return el.href;
            } catch (e) {
              // Skip invalid selectors
              continue;
            }
          }
          return null;
        });
        
        currentUrl = nextLink;
      }

      if (!currentUrl) {
        logger.info(`No more pages found after page ${pageCount}`);
        break;
      }

      // Add small delay between pages to be respectful
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    logger.info(`Completed scraping ${pageCount} pages with ${allProducts.length} total products for seller ${seller.id}`);

    // Tag and save all products
    for (const product of allProducts) {
      let tags = [];
      try {
        tags = await tagImage(product.image_url);
        logger.info(`Product "${product.title}" tagged with: ${tags.join(', ') || 'none'}`);
      } catch (tagErr) {
        logger.warn(`Failed to tag image for "${product.title}": ${tagErr.message}`);
      }

      try {
        await pool.query(
          `INSERT INTO products (seller_id, title, image_url, product_url, tags, status)
           VALUES ($1, $2, $3, $4, $5, 'pending_approval')`,
          [seller.id, product.title, product.image_url, product.product_url, tags]
        );
      } catch (insertErr) {
        if (insertErr.code === '23505') {
          logger.warn(`Product ${product.product_url} already exists, skipping...`);
        } else {
          throw insertErr;
        }
      }
    }
  } finally {
    await page.close();
  }
}

module.exports = { scrapeAllActiveSellers, scrapeSingleSeller };
