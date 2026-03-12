const express = require('express');
const { registerSeller, previewScrape, getPreview, approveSeller, activateSeller } = require('../controllers/sellerController');
const { validateSellerRegistration } = require('../middleware/validation');
const router = express.Router();

router.post('/register', validateSellerRegistration, registerSeller);
router.post('/preview-scrape', previewScrape);
router.get('/:id/preview', getPreview);
router.post('/:id/approve', approveSeller);
router.post('/:id/activate', activateSeller);

module.exports = router;