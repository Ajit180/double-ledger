import { useLocation, useNavigate } from "react-router-dom";
import AuthForm from "../features/auth/components/AuthForm";
import AuthLayout from "../features/auth/components/AuthLayout";
import { useLoginMutation } from "../features/auth/hooks/useAuthMutations";

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const login = useLoginMutation();

  function handleSubmit(credentials) {
    login.mutate(credentials, {
      onSuccess: () => navigate("/wallet", { replace: true }),
    });
  }

  return (
    <AuthLayout>
      <AuthForm
        mode="login"
        isPending={login.isPending}
        error={login.error?.message}
        notice={location.state?.notice}
        onSubmit={handleSubmit}
      />
    </AuthLayout>
  );
}
