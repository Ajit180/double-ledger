import { useNavigate } from "react-router-dom";
import AuthForm from "../features/auth/components/AuthForm";
import AuthLayout from "../features/auth/components/AuthLayout";
import { useRegisterMutation } from "../features/auth/hooks/useAuthMutations";

export default function RegisterPage() {
  const navigate = useNavigate();
  const register = useRegisterMutation();

  function handleSubmit(credentials) {
    register.mutate(credentials, {
      onSuccess: ({ user }) =>
        navigate("/login", {
          replace: true,
          state: {
            notice: {
              type: "success",
              text: `Wallet created for ${user.name}. Sign in to continue.`,
            },
          },
        }),
    });
  }

  return (
    <AuthLayout>
      <AuthForm
        mode="register"
        isPending={register.isPending}
        error={register.error?.message}
        onSubmit={handleSubmit}
      />
    </AuthLayout>
  );
}
