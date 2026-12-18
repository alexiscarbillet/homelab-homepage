/**
 * Homelab addition (no upstream counterpart): the main conf.yml without the sections members do
 * not use. Traefik's passTLSClientCert middleware (gitops apps/home, ingress.certIdentity) sends
 * the verified client certificate's OU and CN, URL-encoded and replacing any value the client
 * sent: Subject%3D%22OU%3Dmember%2CCN%3Dbob%22. A member certificate gets conf.yml without the
 * sections named in MEMBER_HIDDEN_SECTIONS (comma-separated, default "Cluster") and without the
 * items (tiles) titled in MEMBER_HIDDEN_ITEMS (comma-separated, default "Lockpicking", the admin's
 * personal journal); everyone else gets the file as it is. Hiding a link is only cosmetic: the
 * cluster UIs and the lockpicking app refuse members themselves (nginx proxies in
 * homelab-gitops, the app's own certificate check).
 */
const fs = require('fs');
const path = require('path');
const yaml = require('../utils/yaml');

const rootDir = path.join(__dirname, '..', '..');
const MEMBER = /^Subject%3D%22OU%3Dmember%2C/;

const isRootConfig = (req) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  try {
    return path.posix.normalize(decodeURIComponent(req.path)) === '/conf.yml';
  } catch {
    return false;
  }
};

module.exports = () => {
  const file = path.resolve(rootDir, process.env.USER_DATA_DIR || 'user-data', 'conf.yml');
  const names = (value) => new Set(value.split(',').map((name) => name.trim()).filter(Boolean));
  const hidden = names(process.env.MEMBER_HIDDEN_SECTIONS ?? 'Cluster');
  const hiddenItems = names(process.env.MEMBER_HIDDEN_ITEMS ?? 'Lockpicking');
  return (req, res, next) => {
    if (!isRootConfig(req)) return next();
    // The answer depends on the certificate: never reuse one person's copy for another.
    res.set('Cache-Control', 'private, no-store').set('Vary', 'X-Forwarded-Tls-Client-Cert-Info');
    if (!MEMBER.test(req.get('X-Forwarded-Tls-Client-Cert-Info') || '')) return next();
    try {
      const config = yaml.load(fs.readFileSync(file, 'utf8'));
      config.sections = (config.sections || [])
        .filter((section) => !hidden.has(section.name))
        .map((section) => (Array.isArray(section.items)
          ? { ...section, items: section.items.filter((item) => !hiddenItems.has(item.title)) }
          : section));
      return res.type('text/yaml').send(yaml.dump(config, { lineWidth: -1 }));
    } catch {
      // Fail closed: no configuration rather than the full one.
      return res.status(500).json({ success: false, message: 'Could not read config' });
    }
  };
};
