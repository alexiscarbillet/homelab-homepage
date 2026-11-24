/**
 * An endpoint for confirming that the application is up and running
 * Used for better Docker healthcheck results
 * Note that exiting with code 1 indicates failure, and 0 is success
 */

const fs = require('fs');
const logger = require('./utils/json-logger');
/* setting default paths for public and pvt keys to match of ssl-server.js */
const httpsCerts = {
  private: process.env.SSL_PRIV_KEY_PATH || '/etc/ssl/certs/dashy-priv.key',
  public: process.env.SSL_PUB_KEY_PATH || '/etc/ssl/certs/dashy-pub.pem',
};

/* Check if either if simular conditions exist that would of had ssl-server.js to enable ssl */
const isSsl = !!fs.existsSync(httpsCerts.private) && !!fs.existsSync(httpsCerts.public);

const http = require(isSsl ? 'https' : 'http');

/* Location of the server to test */
const isDocker = !!process.env.IS_DOCKER;

/* Get the port to use (depending on, if docker, if SSL) */
const sslPort = process.env.SSL_PORT || (isDocker ? 443 : 4001);
const normalPort = process.env.PORT || (isDocker ? 8080 : 4000);
const port = isSsl ? sslPort : normalPort;

const host = process.env.HOST || '0.0.0.0';
const timeout = 2000;

const agent = new http.Agent({
  rejectUnauthorized: false, // Allow self-signed certificates
});

const requestOptions = {
  host, port, timeout, agent, path: '/healthz',
};

const startTime = new Date(); // Initialize timestamp to calculate time taken

logger.info('healthcheck_started', { port: Number(port) });

/* Creates an HTTP Request to attempt to send GET to app, then exits with appropriate exit code */
const healthCheck = http.request(requestOptions, (response) => {
  response.resume();
  const totalTime = (new Date() - startTime) / 1000;
  const status = response.statusCode;
  const event = status === 200 ? 'healthcheck_succeeded' : 'healthcheck_failed';
  logger[status === 200 ? 'info' : 'error'](event, {
    statusCode: status,
    durationMs: Math.round(totalTime * 1000),
  });
  process.exitCode = status === 200 ? 0 : 1;
});

/* If the server is not running, then print the error code, and exit with 1 */
healthCheck.on('error', (err) => {
  logger.error('healthcheck_request_failed', {
    code: err.code,
    message: err.message,
  });
  process.exitCode = 1;
});

healthCheck.end();
