const { join } = require('path');

/**
 * @type {import("puppeteer").Configuration}
 */
module.exports = {
  // Changes the cache location for Puppeteer to a folder that stays within the workspace
  cacheDirectory: join(__dirname, '.cache', 'puppeteer'),
};
