require('./config'); // validate env
const { scrapeAllActiveSellers } = require('./services/scraperService');
const logger = require('./utils/logger');

scrapeAllActiveSellers()
  .then(() => {
    logger.info('Scraping completed.');
    process.exit(0);
  })
  .catch(err => {
    logger.error('Fatal error during scraping:', err);
    process.exit(1);
  });

