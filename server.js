/**
 * Main entry point for the Homelab Homepage web server.
 * Reads config, runs checks, logs startup details, and starts the server.
 * Registers the Express app.js, which has all the routes, middleware, auth
 * Note: The app must first be built (yarn build) before this script is run
 * */

const dns = require('dns');
const os = require('os');
const http = require('http');

process.env.HOMELAB_JSON_LOGS = 'true';
const logger = require('./services/utils/json-logger');
const app = require('./services/app');
const sslServer = require('./services/utils/ssl-server');
const printMessage = require('./services/utils/print-message');

/* Checks if app is running within a container, from env var */
const isDocker = !!process.env.IS_DOCKER;

/* Checks env var for port. If undefined, will use Port 8080 for Docker, or 4000 for metal */
const port = process.env.PORT || (isDocker ? 8080 : 4000);

/* Let Node choose the unspecified address unless HOST is explicitly set. */
const host = process.env.HOST || undefined;

/* Gets the users local IP and port, then calls to print welcome message */
const printWelcomeMessage = () => {
  dns.promises.lookup(os.hostname())
    .then(({ address }) => {
      const ip = process.env.HOST || address || 'localhost';
      logger.info('server_started', {
        address: printMessage(ip, port, isDocker),
        port: Number(port),
      });
    })
    .catch(() => {
      logger.info('server_started', { port: Number(port) });
    });
};

/* Create HTTP server from app on port, and print welcome message */
http.createServer(app)
  .listen(port, host, () => {
    printWelcomeMessage();
  })
  .on('error', (err) => {
    logger.error('server_start_failed', {
      message: err.message,
      code: err.code,
    });
  });

/* Check, and if possible start SSL server too */
sslServer.startSSLServer(app);
