/**
 * NoSQL injection himoyasi: "$" bilan boshlanadigan yoki "." o'z ichiga olgan
 * kalitlarni body / query / params ichidan (rekursiv) olib tashlaydi.
 */
function clean(value) {
  if (Array.isArray(value)) return value.forEach(clean);
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) delete value[key];
      else clean(value[key]);
    }
  }
}

export function sanitize(req, _res, next) {
  clean(req.body);
  clean(req.query);
  clean(req.params);
  next();
}
