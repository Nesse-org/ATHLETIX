import type { Locale } from "@/types";

// Haqiqiy API'ga ulanishda qo'shilgan yangi matnlar (asosiy lug'at: dictionaries.ts). Kalitlar uchala tilda bir xil bo'lishi shart.
const uz = {
  retry: "Qayta urinish", loadError: "Ma’lumotni yuklab bo‘lmadi.", prev: "Oldingi", next: "Keyingi", delete: "O‘chirish",
  confirmDelete: "Bu yutuqni o‘chirasizmi?", serverDown: "Serverga ulanib bo‘lmadi", serverDownHint: "Internetni tekshiring yoki birozdan so‘ng qayta urinib ko‘ring.",
  nameMin: "Kamida 2 belgi", yrs: "yosh", country: "Davlat", city: "Shahar", birthDate: "Tug‘ilgan sana", weightCategory: "Vazn toifasi", team: "Jamoa / klub",
  joined: "Qo‘shilgan:", noBio: "Biografiya hali qo‘shilmagan.", completeProfile: "Profilingizni to‘ldiring — sport turini tanlang, shunda sportchilar ro‘yxatida ko‘rinasiz.",
  completeHint: "Sport turi, joylashuv, tug‘ilgan sana va biografiyani qo‘shing.", athleteNotFound: "Sportchi topilmadi.", compNotFound: "Musobaqa topilmadi.",
  noAchievements: "Hali yutuqlar yo‘q.", noRegistrations: "Hali musobaqaga yozilmagansiz.", noCompetitions: "Hozircha musobaqalar yo‘q.",
  podiums: "Medallar", myCompetitions: "Mening musobaqalarim", place: "O‘rin", description: "Izoh", futureDate: "Sana kelajakda bo‘lishi mumkin emas",
  deadline: "Ro‘yxatdan o‘tish muddati", registered: "Siz ro‘yxatdan o‘tgansiz", athletesOnly: "Musobaqaga faqat sportchi hisoblari yozila oladi.", regClosed: "Ro‘yxatdan o‘tish yopilgan.",
  editInProfile: "Ism va boshqa ma’lumotlarni “Profil” sahifasida tahrirlang.", currentPassword: "Joriy parol", newPassword: "Yangi parol", confirmPassword: "Yangi parolni takrorlang",
  passwordMismatch: "Parollar bir xil emas", passwordChanged: "Parol muvaffaqiyatli yangilandi.", yourName: "Ismingiz", sportCity: "Sport turi · Shahar",
  level: { beginner: "Boshlang‘ich", amateur: "Havaskor", "semi-pro": "Yarim professional", professional: "Professional" },
  status: { pending: "Kutilmoqda", approved: "Tasdiqlangan", rejected: "Rad etilgan", cancelled: "Bekor qilingan" },
};
type Extra = { x: typeof uz };
const en: Extra["x"] = {
  retry: "Try again", loadError: "Could not load data.", prev: "Previous", next: "Next", delete: "Delete",
  confirmDelete: "Delete this achievement?", serverDown: "Cannot reach the server", serverDownHint: "Check your connection or try again in a moment.",
  nameMin: "At least 2 characters", yrs: "yrs", country: "Country", city: "City", birthDate: "Date of birth", weightCategory: "Weight category", team: "Team / club",
  joined: "Joined", noBio: "No biography added yet.", completeProfile: "Complete your profile — choose your sport so you appear in the athletes list.",
  completeHint: "Add your sport, location, date of birth and a short bio.", athleteNotFound: "Athlete not found.", compNotFound: "Competition not found.",
  noAchievements: "No achievements yet.", noRegistrations: "You have not registered for any competition yet.", noCompetitions: "No competitions yet.",
  podiums: "Medals", myCompetitions: "My competitions", place: "Place", description: "Description", futureDate: "The date cannot be in the future",
  deadline: "Registration deadline", registered: "You are registered", athletesOnly: "Only athlete accounts can register for competitions.", regClosed: "Registration is closed.",
  editInProfile: "Edit your name and other details on the Profile page.", currentPassword: "Current password", newPassword: "New password", confirmPassword: "Repeat new password",
  passwordMismatch: "Passwords do not match", passwordChanged: "Password updated successfully.", yourName: "Your name", sportCity: "Sport · City",
  level: { beginner: "Beginner", amateur: "Amateur", "semi-pro": "Semi-pro", professional: "Professional" },
  status: { pending: "Pending", approved: "Approved", rejected: "Rejected", cancelled: "Cancelled" },
};
const ru: Extra["x"] = {
  retry: "Повторить", loadError: "Не удалось загрузить данные.", prev: "Назад", next: "Вперёд", delete: "Удалить",
  confirmDelete: "Удалить это достижение?", serverDown: "Нет связи с сервером", serverDownHint: "Проверьте соединение или повторите попытку позже.",
  nameMin: "Минимум 2 символа", yrs: "лет", country: "Страна", city: "Город", birthDate: "Дата рождения", weightCategory: "Весовая категория", team: "Команда / клуб",
  joined: "С нами с", noBio: "Биография пока не добавлена.", completeProfile: "Заполните профиль — выберите вид спорта, чтобы попасть в список спортсменов.",
  completeHint: "Добавьте вид спорта, местоположение, дату рождения и краткую биографию.", athleteNotFound: "Спортсмен не найден.", compNotFound: "Соревнование не найдено.",
  noAchievements: "Достижений пока нет.", noRegistrations: "Вы ещё не записаны ни на одно соревнование.", noCompetitions: "Соревнований пока нет.",
  podiums: "Медали", myCompetitions: "Мои соревнования", place: "Место", description: "Описание", futureDate: "Дата не может быть в будущем",
  deadline: "Крайний срок регистрации", registered: "Вы зарегистрированы", athletesOnly: "Записаться на соревнования могут только аккаунты спортсменов.", regClosed: "Регистрация закрыта.",
  editInProfile: "Имя и другие данные редактируются на странице «Профиль».", currentPassword: "Текущий пароль", newPassword: "Новый пароль", confirmPassword: "Повторите новый пароль",
  passwordMismatch: "Пароли не совпадают", passwordChanged: "Пароль успешно обновлён.", yourName: "Ваше имя", sportCity: "Вид спорта · Город",
  level: { beginner: "Начинающий", amateur: "Любитель", "semi-pro": "Полупрофессионал", professional: "Профессионал" },
  status: { pending: "Ожидает", approved: "Подтверждена", rejected: "Отклонена", cancelled: "Отменена" },
};

export const extra: Record<Locale, Extra> = { uz: { x: uz }, en: { x: en }, ru: { x: ru } };
