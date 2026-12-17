import { apiRequest } from "../../../shared/api/apiClient";

export function registerUser(credentials) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: credentials,
  });
}

export function loginUser(credentials) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: credentials,
  });
}

export function refreshSession(refreshToken) {
  return apiRequest("/auth/refresh", {
    method: "POST",
    body: { refreshToken },
  });
}

export function logoutUser(accessToken) {
  return apiRequest("/auth/logout", {
    method: "POST",
    token: accessToken,
  });
}
