# ATHLETIX — Loyiha holati

## Backend
- Express + MongoDB (Mongoose), Socket.IO, `src/` ichida: config, controllers, middleware, models, routes, sockets, utils, validators.
- Env: faqat `PORT`, `CLIENT_URL`, `MONGODB_URI`, `JWT_SECRET`. Cloudinary, Nodemailer va refresh token ishlatilmaydi.
- Modellar tayyor (15 ta, o'zgartirilmagan): User, AthleteProfile, CoachProfile, Organization, Post, Comment, Follow, Achievement, Competition, CompetitionRegistration, Conversation, Message, Notification, CoachInvitation, RefreshToken (hozir ishlatilmaydi).
- Sportlar: Boxing, MMA, Football, Basketball, Tennis, Wrestling, Judo, Swimming, Athletics, Volleyball, Gymnastics, Weightlifting.

### Backend bosqichlari
- [x] Config soddalashtirish — 4 ta env o'zgaruvchi, bitta `JWT_SECRET`
- [x] **Authentication va Authorization** — quyida
- [ ] Profil, qidiruv, musobaqa, yutuq va boshqa REST route'lar — **hali yo'q**

### Authentication (`/api/v1/auth`)
| Endpoint | Tavsif |
|---|---|
| `POST /register` | Ro'yxatdan o'tish. Rol: athlete (default) / coach / organization; **admin rad etiladi**. 201 + cookie |
| `POST /login` | Kirish. Xatoda umumiy "Email yoki parol noto'g'ri" (email mavjudligi bilinmaydi) |
| `POST /logout` | Cookie'ni o'chiradi |
| `GET /me` | Joriy foydalanuvchi (`protect` talab qilinadi) |

- Parol: mavjud `User` modelidagi bcrypt (cost 12) hook'i; API javobida hech qachon chiqmaydi.
- JWT: `JWT_SECRET` bilan (HS256, 7 kun, faqat `sub`). **HttpOnly + SameSite=Lax cookie** `athletix_token` (production'da Secure). Javob body'sida token yo'q.
- `protect` — login qilmaganlarni bloklaydi (401). Foydalanuvchi, rol va ban holati har so'rovda bazadan olinadi: bloklangan/o'chirilgan foydalanuvchi tokeni darhol ishlamaydi.
- `authorize(...roles)` — athlete / coach / organization / admin rollarini tekshiradi (403). Ishlatilishi: `router.get('/x', protect, authorize('admin'), handler)`.
- Takroriy email/username: modeldagi unique indekslar → mavjud `errorHandler` orqali 409.
- Validatsiya: Zod (`validators/auth.validator.js`). Mavjud `authLimiter`, `sanitize`, Helmet, CORS, global limiter ishlatilgan; yangi security middleware qo'shilmagan.

### Backend bo'yicha eslatmalar
- Logout stateless: cookie o'chadi, lekin o'g'irlangan token 7 kungacha yaroqli (refresh token/blacklist yo'q). Ban va o'chirish esa darhol ta'sir qiladi.
- `register` va `login` bitta `authLimiter` hisoblagichini bo'lishadi (IP bo'yicha 15 daqiqada 20 urinish; muvaffaqiyatli kirishlar ham sanaladi).
- CSRF: faqat `SameSite=Lax` cookie + CORS (faqat `CLIENT_URL`) ishlaydi; alohida Origin tekshiruvi yo'q. Frontend va API turli *saytlarda* (domen) deploy qilinsa, qayta ko'rib chiqiladi.
- Admin hisobi faqat bazada to'g'ridan-to'g'ri yaratiladi. `npm run seed` skripti package.json'da bor, lekin `src/utils/seed.js` fayli hali yo'q.
- Register profil hujjatini (AthleteProfile va h.k.) yaratmaydi — profil bosqichida qilinadi.
- Parol qoidasi: kamida 8 belgi, kamida bitta harf va raqam, ko'pi bilan 72 bayt (bcrypt chegarasi).

### Tekshiruv holati (backend auth)
- Barcha backend `.js` fayllar `node --check` dan o'tgan. Zod validatorlari mustaqil skriptda tekshirilgan (sandbox'dagi zod 3.25 bilan; loyiha zod ^4 ishlatadi).
- ⚠️ `npm test` sandbox'da **ishga tushirilmadi** (tarmoq yo'q, `node_modules` yo'q). Sizda: `cd backend && npm install && npm test`.
- `tests/auth.test.js` (mavjud `foundation.test.js` o'zgartirilmagan): (1) bazasiz qism har doim ishlaydi; (2) haqiqiy MongoDB bilan to'liq oqim faqat `127.0.0.1`/`localhost` yoki nomida `test` bor bazada ishlaydi, aks holda o'tkazib yuboriladi (Atlas dev bazasi ifloslanmasligi uchun). To'liq: `MONGODB_URI=mongodb://127.0.0.1:27017/athletix_test npm test`.

## Frontend (`frontend/`)
Stack: Next.js (App Router), TypeScript, Tailwind CSS 3, Lucide React, Axios. Boshqa kutubxona yo'q.

### Bosqichlar
- [x] **1-bosqich** — loyiha asosi, dizayn tokenlari (dark/light, lime accent), 3 tilli i18n (uz/ru/en), Landing Page
- [ ] 2-bosqich — Login, Register
- [ ] 3-bosqich — Athlete Dashboard (sidebar, navbar, statistika, yutuqlar, yangiliklar UI)
- [ ] 4-bosqich — Athlete Profile, Explore Athletes
- [ ] 5-bosqich — Competitions, Settings

### Tuzilma
- `src/app` — layout, sahifalar, `globals.css` (rang tokenlari)
- `src/components/ui` — Button, Logo, ThemeToggle, LanguageSwitcher
- `src/components/landing` — Navbar, Hero, About, Features, Benefits, Cta, Footer
- `src/components/providers` — I18nProvider
- `src/i18n` — `uz.ts` (asosiy), `ru.ts`, `en.ts` (uz tuzilishiga majburiy mos)
- `src/lib` — `api.ts` (Axios), `theme.ts`

### Qarorlar
- Til: cookie `athletix-locale` (standart `uz`); mavzu: `localStorage` `athletix-theme` (standart `dark`).
- i18n uchun tashqi kutubxona ishlatilmagan (yengil kontekst + lug'at).

### Tekshiruv holati
- Barcha `.ts/.tsx` fayllar sintaksis tekshiruvidan o'tgan; 3 ta lug'at TypeScript bilan to'liq mos.
- ⚠️ `npm install` va `npm run build` **hali bajarilmagan** (sandbox'da tarmoq yo'q). Birinchi navbatda: `cd frontend && npm install && npm run build`.

## API INTEGRATION TODO
- [ ] Auth (register/login/logout/me) — **backend tayyor**, frontend hali ulanmagan (2-bosqich). Token HttpOnly cookie'da: Axios'da `withCredentials: true` kerak (`src/lib/api.ts`), `CLIENT_URL` frontend origini bilan bir xil bo'lishi shart; token localStorage'ga yozilmaydi.
- [ ] Athlete profil (olish/tahrirlash) — yo'q.
- [ ] Sportchilarni qidirish (Explore) — yo'q.
- [ ] Musobaqalar ro'yxati/ro'yxatdan o'tish — yo'q.
- [ ] Yutuqlar (Achievements) — yo'q.
- [ ] Sport yangiliklari manbasi — backendda model ham yo'q (aniqlash kerak).
- [ ] Dashboard statistikasi — yo'q.
- [ ] Rasm yuklash — backendda ataylab kechiktirilgan.

## Ma'lum cheklovlar
- Landing'dagi `/login`, `/register`, `/explore` havolalari keyingi bosqichlarda yaratiladi (hozir 404).
- Hero'dagi profil kartasi — namuna UI (sahifada "Namuna ko'rinish" deb belgilangan), API ma'lumoti emas.

---

## 1-kunlik MVP yangilanishi (2026-12-01)

### Backend (yangi REST route'lar)
| Endpoint | Tavsif |
|---|---|
| `GET/PUT /api/v1/users/me/profile` | O'z profilingiz (ism + sportchi profili; upsert) |
| `PUT /api/v1/users/me/password` | Parolni almashtirish (joriy parol tekshiriladi, bcrypt) |
| `GET /api/v1/athletes` | Ommaviy ro'yxat: `q, sport, experienceLevel, location, page, limit(<=50)` |
| `GET /api/v1/athletes/:username` | Ommaviy profil + yutuqlar (email chiqmaydi) |
| `GET/POST/DELETE /api/v1/achievements` | O'z yutuqlaringiz (`/me`), qo'shish, o'chirish |
| `GET /api/v1/competitions`, `GET /:id` | Ro'yxat (upcoming/completed, pagination) va tafsilot |
| `POST /api/v1/competitions/:id/register` | Sportchi ro'yxatdan o'tadi (takror/to'lgan/yopilgan tekshiriladi) |
| `GET /api/v1/competitions/registrations/me` | Mening ro'yxatdan o'tishlarim |
| `POST /api/v1/competitions` | Faqat organization/admin |

- `npm run seed` endi mavjud (`src/utils/seed.js`): faqat demo musobaqalar, parol yozmaydi.
- Yangi indekslar: `AthleteProfile {createdAt,_id}`, `{sport,createdAt}`; `Competition {status,date}`.
- Yangi env (ixtiyoriy): `TRUST_PROXY_HOPS` (default 1; Vercel+Render uchun 2).

### Frontend
- Login/Register: `Field` komponenti `AuthForm` tashqarisiga chiqarildi (forma tozalanishi va ko'rsatish/yashirish xatosi shundan edi); server xatolari maydon ostida.
- Soxta `Aziz Karimov`, mock sportchi/musobaqa/yutuq/faollik ma'lumotlari olib tashlandi; barcha sahifalar API'dan oladi.
- Yangi sahifalar: `/athletes/[username]`, `/competitions/[id]`.
- `/api/*` Next.js `rewrites` orqali backend'ga yo'naltiriladi (cookie first-party). Env: `BACKEND_URL`.
- Tezlik: so'rovlar keshi/dedupe (`getCached`), debounce, pagination, skeleton'lar, `optimizePackageImports`.

### Qolgan ishlar
- Follow/post/chat/notification API'lari yo'q (UI ham yo'q — soxta emas).
- Rasm yuklash (avatar/banner), parolni tiklash (email), hisobni o'chirish — kechiktirilgan.
- `npm install`, `npm test`, `npm run typecheck`, `npm run build` — sandbox'da tarmoq yo'qligi uchun bu yerda ishga tushirilmagan; lokal bajaring.
