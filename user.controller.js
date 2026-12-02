import bcrypt from 'bcrypt';
import { AthleteProfile, Achievement, CompetitionRegistration, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, paginated } from '../utils/apiResponse.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../utils/token.js';

const PROFILE_FIELDS = ['sport', 'birthDate', 'country', 'city', 'weightCategory', 'heightCm', 'experienceYears', 'experienceLevel', 'bio', 'teamName'];
const PUBLIC_USER = 'firstName lastName username role isVerifiedAccount createdAt followersCount';
const PUBLIC_PROFILE = 'user sport country city weightCategory experienceLevel experienceYears birthDate heightCm bio teamName stats';

const emptyToUnset = (v) => (v === '' || v === null ? undefined : v);

/** Ommaviy ko'rinish: email va boshqa shaxsiy maydonlarsiz */
function publicCard(p) {
  const age = p.birthDate ? Math.floor((Date.now() - new Date(p.birthDate).getTime()) / (365.25 * 24 * 3600 * 1000)) : null;
  return {
    id: String(p.user._id),
    username: p.user.username,
    firstName: p.user.firstName,
    lastName: p.user.lastName,
    verified: !!p.user.isVerifiedAccount,
    sport: p.sport,
    country: p.country || '',
    city: p.city || '',
    weightCategory: p.weightCategory || '',
    experienceLevel: p.experienceLevel,
    experienceYears: p.experienceYears ?? 0,
    age,
    heightCm: p.heightCm ?? null,
    bio: p.bio || '',
    teamName: p.teamName || '',
    stats: p.stats || {},
  };
}

export const getMyProfile = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const [profile, registrations] = await Promise.all([
    AthleteProfile.findOne({ user: req.user._id }).lean(),
    CompetitionRegistration.countDocuments({ athlete: req.user._id }),
  ]);
  const achievements = await Achievement.countDocuments({ user: req.user._id });
  ok(res, { user: req.user, profile: profile ? { ...profile, id: String(profile._id) } : null, counts: { achievements, registrations } });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const body = req.body;
  const userPatch = {};
  if (body.firstName) userPatch.firstName = body.firstName;
  if (body.lastName) userPatch.lastName = body.lastName;
  if (Object.keys(userPatch).length) {
    Object.assign(req.user, userPatch);
    await req.user.save();
  }

  let profile = null;
  if (req.user.role === 'athlete') {
    const set = {};
    const unset = {};
    for (const f of PROFILE_FIELDS) {
      if (body[f] === undefined) continue;
      const v = emptyToUnset(body[f]);
      if (v === undefined) unset[f] = '';
      else set[f] = v;
    }
    const existing = await AthleteProfile.findOne({ user: req.user._id });
    if (!existing && !set.sport) {
      throw ApiError.badRequest('Profilni yaratish uchun sport turini tanlang', { code: 'VALIDATION_ERROR', errors: [{ field: 'sport', message: 'Sport turi majburiy' }] });
    }
    profile = existing || new AthleteProfile({ user: req.user._id });
    for (const [k, v] of Object.entries(set)) profile.set(k, v);
    for (const k of Object.keys(unset)) profile.set(k, undefined);
    await profile.save(); // modeldagi validatsiyalar ishlaydi
  } else {
    profile = await AthleteProfile.findOne({ user: req.user._id });
  }
  ok(res, { user: req.user, profile }, 'Profil saqlandi');
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw ApiError.badRequest('Joriy parol noto‘g‘ri', { code: 'WRONG_PASSWORD', errors: [{ field: 'currentPassword', message: 'Joriy parol noto‘g‘ri' }] });
  }
  if (await bcrypt.compare(newPassword, user.password)) {
    throw ApiError.badRequest('Yangi parol joriy paroldan farq qilishi kerak', { code: 'SAME_PASSWORD', errors: [{ field: 'newPassword', message: 'Yangi parol joriy paroldan farq qilishi kerak' }] });
  }
  user.password = newPassword; // pre('save') hook hash qiladi
  await user.save();
  setAuthCookie(res, signToken(user.id)); // cookie'ni yangilaymiz (sessiya davom etadi)
  ok(res, {}, 'Parol yangilandi');
});

export const listAthletes = asyncHandler(async (req, res) => {
  const { q, sport, experienceLevel, location, page, limit } = req.query;
  const filter = {};
  if (sport) filter.sport = sport;
  if (experienceLevel) filter.experienceLevel = experienceLevel;
  if (location) {
    const rx = new RegExp(escapeRegex(location), 'i');
    filter.$or = [{ city: rx }, { country: rx }];
  }

  // Bloklangan foydalanuvchilar chiqmaydi; qidiruv username/ism bo'yicha
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    const ids = await User.find({ isBanned: false, $or: [{ firstName: rx }, { lastName: rx }, { username: rx }] })
      .select('_id').limit(1000).lean();
    filter.user = { $in: ids.map((u) => u._id) };
  } else {
    const banned = await User.find({ isBanned: true }).select('_id').lean(); // odatda bo'sh yoki juda kichik
    if (banned.length) filter.user = { $nin: banned.map((u) => u._id) };
  }

  const [items, total] = await Promise.all([
    AthleteProfile.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).select(PUBLIC_PROFILE).populate('user', PUBLIC_USER).lean(),
    AthleteProfile.countDocuments(filter),
  ]);
  res.set('Cache-Control', 'private, max-age=20');
  paginated(res, items.filter((p) => p.user).map(publicCard), { page, limit, total });
});

export const getAthlete = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username, isBanned: false }).select(PUBLIC_USER).lean();
  if (!user) throw ApiError.notFound('Sportchi topilmadi');
  const [profile, achievements] = await Promise.all([
    AthleteProfile.findOne({ user: user._id }).select(PUBLIC_PROFILE).lean(),
    Achievement.find({ user: user._id }).sort({ date: -1 }).limit(30).select('competitionName sport date place medal description').lean(),
  ]);
  const card = publicCard({ ...(profile || { sport: undefined }), user });
  res.set('Cache-Control', 'private, max-age=20');
  ok(res, {
    athlete: { ...card, role: user.role, joinedAt: user.createdAt },
    achievements: achievements.map((a) => ({ ...a, id: String(a._id), _id: undefined })),
  });
});
