import { Competition, CompetitionRegistration } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok, paginated } from '../utils/apiResponse.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const LIST_FIELDS = 'title sport date endDate location registrationDeadline maxParticipants participantsCount status organizer';

const shape = (c) => ({
  ...c,
  id: String(c._id),
  _id: undefined,
  organizer: c.organizer && typeof c.organizer === 'object' && c.organizer.username
    ? { username: c.organizer.username, firstName: c.organizer.firstName, lastName: c.organizer.lastName }
    : undefined,
  isRegistrationOpen:
    c.status === 'open' && new Date(c.registrationDeadline) > new Date() && (!c.maxParticipants || c.participantsCount < c.maxParticipants),
});

export const listCompetitions = asyncHandler(async (req, res) => {
  const { sport, status, q, page, limit } = req.query;
  const now = new Date();
  // upcoming: ochiq va sanasi kelajakda; completed: tugagan yoki sanasi o'tib ketgan (draft/cancelled chiqmaydi)
  const finalFilter = status === 'completed'
    ? { $or: [{ status: 'completed' }, { status: { $in: ['open', 'closed'] }, date: { $lt: now } }] }
    : { status: 'open', date: { $gte: now } };
  if (sport) finalFilter.sport = sport;
  if (q) finalFilter.title = new RegExp(escapeRegex(q), 'i');

  const sort = status === 'completed' ? { date: -1 } : { date: 1 };
  const [items, total] = await Promise.all([
    Competition.find(finalFilter).sort(sort).skip((page - 1) * limit).limit(limit).select(LIST_FIELDS).lean(),
    Competition.countDocuments(finalFilter),
  ]);
  res.set('Cache-Control', 'private, max-age=20');
  paginated(res, items.map(shape), { page, limit, total });
});

export const getCompetition = asyncHandler(async (req, res) => {
  const c = await Competition.findById(req.params.id).populate('organizer', 'username firstName lastName').lean();
  if (!c || c.status === 'draft') throw ApiError.notFound('Musobaqa topilmadi');
  let registration = null;
  if (req.user) {
    registration = await CompetitionRegistration.findOne({ competition: c._id, athlete: req.user._id }).select('status createdAt').lean();
  }
  res.set('Cache-Control', 'no-store');
  ok(res, { competition: shape(c), registration: registration ? { status: registration.status, createdAt: registration.createdAt } : null });
});

export const registerForCompetition = asyncHandler(async (req, res) => {
  const comp = await Competition.findById(req.params.id);
  if (!comp || comp.status === 'draft') throw ApiError.notFound('Musobaqa topilmadi');
  if (!comp.isRegistrationOpen) throw ApiError.badRequest('Bu musobaqaga ro‘yxatdan o‘tish yopilgan', { code: 'REGISTRATION_CLOSED' });

  if (await CompetitionRegistration.exists({ competition: comp._id, athlete: req.user._id })) {
    throw ApiError.conflict('Siz bu musobaqaga allaqachon ro‘yxatdan o‘tgansiz', { code: 'ALREADY_REGISTERED' });
  }
  // Avval ro'yxatni yaratamiz (unique indeks takroriy urinishni 409 qiladi), keyin sonni shartli oshiramiz
  const reg = await CompetitionRegistration.create({ competition: comp._id, athlete: req.user._id, ...req.body });
  const bumped = await Competition.updateOne(
    { _id: comp._id, $or: [{ maxParticipants: { $exists: false } }, { maxParticipants: null }, { $expr: { $lt: ['$participantsCount', '$maxParticipants'] } }] },
    { $inc: { participantsCount: 1 } },
  );
  if (!bumped.modifiedCount) {
    await CompetitionRegistration.deleteOne({ _id: reg._id });
    throw ApiError.badRequest('Joylar tugadi', { code: 'COMPETITION_FULL' });
  }
  created(res, { registration: { id: String(reg._id), status: reg.status } }, 'Ro‘yxatdan o‘tdingiz');
});

export const myRegistrations = asyncHandler(async (req, res) => {
  const items = await CompetitionRegistration.find({ athlete: req.user._id })
    .sort({ createdAt: -1 }).limit(50).populate('competition', 'title sport date location status').lean();
  res.set('Cache-Control', 'no-store');
  ok(res, { items: items.filter((r) => r.competition).map((r) => ({ id: String(r._id), status: r.status, createdAt: r.createdAt, competition: { ...r.competition, id: String(r.competition._id), _id: undefined } })) });
});

export const createCompetition = asyncHandler(async (req, res) => {
  const doc = await Competition.create({ ...req.body, organizer: req.user._id, status: 'open' });
  created(res, { competition: doc }, 'Musobaqa yaratildi');
});
