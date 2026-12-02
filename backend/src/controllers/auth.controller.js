import bcrypt from 'bcrypt';
import { User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok } from '../utils/apiResponse.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../utils/token.js';

// Email topilmasa ham bcrypt ishlatiladi — javob vaqti bo'yicha email mavjudligini bilib bo'lmasin
let dummyHash;
const getDummyHash = () => (dummyHash ??= bcrypt.hash('athletix-dummy-password', 12));

export const register = asyncHandler(async (req, res) => {
  // req.body validatsiyadan o'tgan: faqat firstName, lastName, username, email, password, role (admin emas)
  const user = await User.create(req.body); // parol modeldagi hook'da hash qilinadi; takroriy email/username → 409
  setAuthCookie(res, signToken(user.id));
  created(res, { user }, 'Ro‘yxatdan o‘tdingiz'); // toJSON parolni olib tashlaydi
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  let valid = false;
  if (user) valid = await user.comparePassword(password);
  else await bcrypt.compare(password, await getDummyHash());

  if (!valid) throw ApiError.unauthorized('Email yoki parol noto‘g‘ri', { code: 'INVALID_CREDENTIALS' });
  if (user.isBanned) throw ApiError.forbidden('Hisobingiz bloklangan', { code: 'ACCOUNT_BANNED' });

  setAuthCookie(res, signToken(user.id));
  ok(res, { user }, 'Tizimga kirdingiz');
});

export const logout = (_req, res) => {
  clearAuthCookie(res);
  ok(res, {}, 'Tizimdan chiqdingiz');
};

export const me = (req, res) => {
  res.set('Cache-Control', 'no-store');
  ok(res, { user: req.user });
};
