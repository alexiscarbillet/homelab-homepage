const isTrustedProxy = require('../utils/trusted-proxy');
const logger = require('../utils/json-logger');

module.exports = (config, req) => {
  try {
    if (config.appConfig?.auth?.enableHeaderAuth) {
      const { userHeader = 'Remote-User' } = config.appConfig.auth.headerAuth;
      const { proxyWhitelist } = config.appConfig.auth.headerAuth;
      if (isTrustedProxy(proxyWhitelist, req.socket.remoteAddress)) {
        return { success: true, user: req.headers[userHeader.toLowerCase()] };
      }
    }
    return {};
  } catch (e) {
    logger.error('user_lookup_failed', { message: e.message || String(e) });
    return { success: false };
  }
};
