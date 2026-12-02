const ts = () => new Date().toISOString();
const silent = process.env.NODE_ENV === 'test';

export const logger = {
  info: (...a) => !silent && console.log(`[${ts()}] INFO `, ...a),
  warn: (...a) => !silent && console.warn(`[${ts()}] WARN `, ...a),
  error: (...a) => !silent && console.error(`[${ts()}] ERROR`, ...a),
};
