import StudyApp from "@/features/StudyApp";
export const dynamic = "force-dynamic";
export default function Page() {
  return (
    <StudyApp
      google={Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
      )}
    />
  );
}
