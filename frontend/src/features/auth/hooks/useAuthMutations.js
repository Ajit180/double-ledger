import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
} from "../api/authApi";
import {
  clearRefreshToken,
  getRefreshToken,
  saveRefreshToken,
} from "../api/authStorage";
import { useAuthStore } from "../store/authStore";

export function useRegisterMutation() {
  return useMutation({ mutationFn: registerUser });
}

export function useLoginMutation() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: loginUser,
    onSuccess: ({ accessToken, refreshToken, user }) => {
      saveRefreshToken(refreshToken);
      setSession({ accessToken, user });
    },
  });
}

async function revokeSession(accessToken) {
  try {
    await logoutUser(accessToken);
    return { revoked: true };
  } catch (logoutError) {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      return { revoked: false, error: logoutError };
    }

    try {
      const renewedSession = await refreshSession(refreshToken);
      saveRefreshToken(renewedSession.refreshToken);
      await logoutUser(renewedSession.accessToken);
      return { revoked: true };
    } catch (refreshError) {
      return { revoked: false, error: refreshError };
    }
  }
}

export function useLogoutMutation() {
  const clearSession = useAuthStore((state) => state.clearSession);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: revokeSession,
    onSuccess: () => {
      clearRefreshToken();
      clearSession();
      queryClient.removeQueries({ queryKey: ["auth", "restore"] });
    },
  });
}
