import { Achievement, AthleteProfile } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok } from '../utils/apiResponse.js';

const MAX_PER_USER = 200;

/** Profil statistikasini yutuqlar bo'yicha qayta hisoblaydi (kichik hajm — arzon) */
async function syncStats(userId) {
  const rows = await Achievement.aggregate([{ $match: { user: userId } }, { $group: { _id: '$medal', n: { $sum: 1 } } }]);
  const by = Object.fromEntries(rows.map((r) => [r._id, r.n]));
  const total = rows.reduce((s, r) => s + r.n, 0);
  await AthleteProfile.updateOne(
    { user: userId },
    { $set: { 'stats.achievements': total, 'stats.gold': by.gold || 0, 'stats.silver': by.silver || 0, 'stats.bronze': by.bronze || 0 } },
  );
}

export const listMine = asyncHandler(async (req, res) => {
  const items = await Achievement.find({ user: req.user._id }).sort({ date: -1 }).limit(MAX_PER_USER).lean();
  res.set('Cache-Control', 'no-store');
  ok(res, { items: items.map((a) => ({ ...a, id: String(a._id), _id: undefined })) });
});

export const createOne = asyncHandler(async (req, res) => {
  if ((await Achievement.countDocuments({ user: req.user._id })) >= MAX_PER_USER) {
    throw ApiError.badRequest('Yutuqlar soni chegarasiga yetdingiz', { code: 'LIMIT_REACHED' });
  }
  const body = { ...req.body };
  if (body.place === '' || body.place === null) delete body.place;
  const doc = await Achievement.create({ ...body, user: req.user._id });
  await syncStats(req.user._id);
  created(res, { achievement: doc }, 'Yutuq qo‘shildi');
});

export const removeOne = asyncHandler(async (req, res) => {
  const doc = await Achievement.findOneAndDelete({ _id: req.params.id, user: req.user._id }); // faqat o'zinikini
  if (!doc) throw ApiError.notFound('Yutuq topilmadi');
  await syncStats(req.user._id);
  ok(res, {}, 'Yutuq o‘chirildi');
});
