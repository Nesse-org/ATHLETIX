export const ok = (res, data = {}, message, status = 200) =>
  res.status(status).json({ success: true, ...(message && { message }), ...data });

export const created = (res, data = {}, message) => ok(res, data, message, 201);

export const paginated = (res, items, { page, limit, total }) =>
  res.json({
    success: true,
    items,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
  });
