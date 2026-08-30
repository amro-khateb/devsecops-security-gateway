function validateApiKey(key) {
  if (!key || typeof key !== 'string') {
    return false;
  }
  // The key must start with "sk-" and be at least 10 characters long..
  return key.startsWith('sk-') && key.length >= 10;
}

module.exports = { validateApiKey };