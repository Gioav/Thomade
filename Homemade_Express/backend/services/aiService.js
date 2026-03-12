const tf = require('@tensorflow/tfjs-node');
const mobilenet = require('@tensorflow-models/mobilenet');
const axios = require('axios');
const logger = require('../utils/logger');

let model = null;

async function loadModel() {
  if (!model) {
    try {
      logger.info('Loading MobileNet model...');
      model = await mobilenet.load();
      logger.info('MobileNet model loaded.');
    } catch (err) {
      logger.error('Error loading MobileNet model:', err);
      throw err;
    }
  }
  return model;
}

async function tagImage(imageUrl) {
  try {
    const net = await loadModel();

    // Fetch image as a buffer
    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    const buffer = Buffer.from(response.data, 'binary');

    // Decode image into a 3D tensor
    const tensor = tf.node.decodeImage(buffer, 3);

    // Perform classification - get top predictions
    const predictions = await net.classify(tensor, 7); // Get top 7 predictions for more variety

    // Clean up tensor memory
    tensor.dispose();

    // Extract and clean tags (remove duplicates and format)
    let tags = predictions
      .map(p => p.className.split(',')[0].trim().toLowerCase())
      .filter((tag, index, self) => self.indexOf(tag) === index && tag.length > 0); // Remove duplicates

    // Filter out overly generic tags that aren't useful for products
    const genericTags = ['object', 'artifact', 'entity', 'item', 'thing', 'product'];
    tags = tags.filter(tag => !genericTags.includes(tag));

    // Limit to top 5 most relevant tags
    tags = tags.slice(0, 5);

    logger.info(`Tagged image with: ${tags.join(', ') || 'no tags found'}`);
    return tags;
  } catch (err) {
    logger.error(`Failed to tag image ${imageUrl}:`, err.message);
    return [];
  }
}

module.exports = { tagImage };
