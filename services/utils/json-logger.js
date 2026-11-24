function write(level, event, fields = {}) {
  const record = {
    ...fields,
    timestamp: new Date().toISOString(),
    level,
    service: 'homelab-homepage',
    event,
  };
  const line = JSON.stringify(record);

  if (level === 'error') {
    console.error(line); // eslint-disable-line no-console
  } else if (level === 'warn') {
    console.warn(line); // eslint-disable-line no-console
  } else {
    console.info(line); // eslint-disable-line no-console
  }
}

module.exports = {
  info: (event, fields) => write('info', event, fields),
  warn: (event, fields) => write('warn', event, fields),
  error: (event, fields) => write('error', event, fields),
};
