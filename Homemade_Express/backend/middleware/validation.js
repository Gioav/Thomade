function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

const validateSellerRegistration = (req, res, next) => {
  const { email, website_url } = req.body;
  if (!email || !website_url) {
    return res.status(400).json({ error: 'Email and website URL required' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }
  if (!isValidUrl(website_url)) {
    return res.status(400).json({ error: 'Invalid website URL' });
  }
  next();
};

module.exports = { validateSellerRegistration };