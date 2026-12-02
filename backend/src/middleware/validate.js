/**
 * Zod sxemalar bilan body / query / params ni tekshiradi va tozalangan qiymatni req ga yozadi.
 * Foydalanish: router.post('/', validate({ body: schema }), controller)
 */
export const validate = (schemas = {}) => (req, _res, next) => {
  try {
    for (const part of ['params', 'query', 'body']) {
      if (schemas[part]) req[part] = schemas[part].parse(req[part] ?? {});
    }
    next();
  } catch (err) {
    next(err); // ZodError -> errorHandler
  }
};
