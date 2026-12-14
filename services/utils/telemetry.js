const promClient = require('prom-client');
const logger = require('./json-logger');

const registry = new promClient.Registry();
promClient.collectDefaultMetrics({
  register: registry,
  prefix: 'homelab_homepage_',
});

const requestsTotal = new promClient.Counter({
  name: 'homelab_homepage_http_requests_total',
  help: 'Total number of completed HTTP requests.',
  labelNames: ['method', 'status_code'],
  registers: [registry],
});

const requestDuration = new promClient.Histogram({
  name: 'homelab_homepage_http_request_duration_seconds',
  help: 'Duration of completed HTTP requests in seconds.',
  labelNames: ['method', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [registry],
});

function requestMetricsMiddleware(req, res, next) {
  if (req.path === '/metrics') return next();

  const startedAt = process.hrtime.bigint();
  res.once('finish', () => {
    const durationSeconds = Number(process.hrtime.bigint() - startedAt) / 1e9;
    const labels = {
      method: req.method,
      status_code: String(res.statusCode),
    };

    requestsTotal.inc(labels);
    requestDuration.observe(labels, durationSeconds);
    // Successful health checks and monitoring checks are only counted, not logged.
    const monitoring = req.path === '/healthz' || /^Blackbox-Exporter\//.test(req.get('user-agent') || '');
    if (monitoring && res.statusCode < 400) return;
    logger.info('http_request_completed', {
      method: req.method,
      statusCode: res.statusCode,
      durationMs: Math.round(durationSeconds * 1000 * 100) / 100,
    });
  });

  return next();
}

async function metricsHandler(req, res, next) {
  try {
    res.set('Content-Type', registry.contentType).send(await registry.metrics());
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  metricsHandler,
  requestMetricsMiddleware,
};
