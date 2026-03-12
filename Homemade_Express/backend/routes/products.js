const express = require('express');
const { 
  getProducts, 
  getPreviewProducts, 
  triggerScrape, 
  approvePreview, 
  rejectPreview 
} = require('../controllers/productController');
const router = express.Router();

router.get('/', getProducts);
router.get('/preview/:sellerId', getPreviewProducts);
router.post('/scrape/:sellerId', triggerScrape);
router.post('/approve/:sellerId', approvePreview);
router.post('/reject/:sellerId', rejectPreview);

module.exports = router;
