import ProfileGate from "../../components/ProfileGate";
import AppShell from "../../components/app/AppShell";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProfileGate>
      <AppShell>{children}</AppShell>
    </ProfileGate>
  );
}
