import AuthLayout from "@/components/ui/auth-layout";
import GuestRoute from "@/components/shared/guest-route";
import LoginForm from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <GuestRoute>
      <AuthLayout>
        <LoginForm />
      </AuthLayout>
    </GuestRoute>
  );
}