import { ProfileView } from "@/components/athletes/ProfileView";

export default async function AthletePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfileView username={username.toLowerCase()} />;
}
