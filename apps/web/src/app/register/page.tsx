import AuthLayout from "@/components/ui/auth-layout";
import GuestRoute from "@/components/shared/guest-route";
import RegisterForm from "@/features/auth/components/register-form";

export default function RegisterPage() {
  return (
    <GuestRoute>
      <AuthLayout>
        <RegisterForm />
      </AuthLayout>
    </GuestRoute>
  );
}