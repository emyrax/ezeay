import ProfileGate from "../../components/ProfileGate";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProfileGate>{children}</ProfileGate>;
}
