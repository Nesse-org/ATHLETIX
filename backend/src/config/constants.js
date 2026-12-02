export const ROLES = Object.freeze({
  ATHLETE: 'athlete',
  COACH: 'coach',
  ORGANIZATION: 'organization',
  ADMIN: 'admin',
});
export const ROLE_LIST = Object.values(ROLES);
// Admin ro'yxatdan o'tish orqali yaratilmaydi (faqat seed / admin tomonidan)
export const SELF_REGISTER_ROLES = [ROLES.ATHLETE, ROLES.COACH, ROLES.ORGANIZATION];

export const SPORTS = Object.freeze([
  'Boxing', 'MMA', 'Football', 'Basketball', 'Tennis', 'Wrestling',
  'Judo', 'Swimming', 'Athletics', 'Volleyball', 'Gymnastics', 'Weightlifting',
]);

export const EXPERIENCE_LEVELS = Object.freeze(['beginner', 'amateur', 'semi-pro', 'professional']);
export const MEDALS = Object.freeze(['gold', 'silver', 'bronze', 'none']);

export const COMPETITION_STATUS = Object.freeze(['draft', 'open', 'closed', 'cancelled', 'completed']);
export const REGISTRATION_STATUS = Object.freeze(['pending', 'approved', 'rejected', 'cancelled']);
export const INVITATION_STATUS = Object.freeze(['pending', 'accepted', 'declined', 'cancelled']);

export const NOTIFICATION_TYPES = Object.freeze([
  'follow', 'like', 'comment', 'coach_invitation', 'invitation_response',
  'competition_registration', 'registration_status', 'message', 'achievement',
]);

export const REPORT_REASONS = Object.freeze(['spam', 'abuse', 'inappropriate', 'fake', 'other']);
