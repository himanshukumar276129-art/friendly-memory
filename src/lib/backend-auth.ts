import axiosInstance from "@/config/axios";
import {
  API_ENDPOINTS,
  apiWithRetry,
  clearStoredAuthTokens,
  setStoredAccessToken,
} from "@/config/api";

type LoginPayload = {
  email: string;
  password: string;
};

type RegisterPayload = LoginPayload & {
  fullName: string;
  referralCode?: string;
};

function extractAccessToken(data: any) {
  return (
    data?.access_token ??
    data?.accessToken ??
    data?.token ??
    data?.session?.access_token ??
    data?.session?.accessToken ??
    data?.data?.access_token ??
    null
  );
}

async function persistAccessToken(responseData: any) {
  const accessToken = extractAccessToken(responseData);
  if (accessToken) {
    setStoredAccessToken(accessToken);
  }
  return accessToken;
}

export async function loginUser(payload: LoginPayload) {
  const response = await apiWithRetry(() => axiosInstance.post(API_ENDPOINTS.AUTH.LOGIN, payload));
  const accessToken = await persistAccessToken(response.data);

  return {
    ...response.data,
    accessToken,
  };
}

export async function registerUser(payload: RegisterPayload) {
  const response = await apiWithRetry(() =>
    axiosInstance.post(API_ENDPOINTS.AUTH.REGISTER, payload),
  );
  const accessToken = await persistAccessToken(response.data);

  return {
    ...response.data,
    accessToken,
  };
}

export async function logoutUser() {
  try {
    await apiWithRetry(() => axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT));
  } catch (error) {
    console.warn("Backend logout failed, clearing local token anyway.", error);
  } finally {
    clearStoredAuthTokens();
  }
}

export async function syncBackendUserProfile(payload: Record<string, unknown>) {
  return apiWithRetry(() => axiosInstance.post(API_ENDPOINTS.USER.SYNC, payload));
}

export async function fetchBackendUserProfile() {
  return apiWithRetry(() => axiosInstance.get(API_ENDPOINTS.USER.PROFILE));
}

export async function fetchBackendWallet() {
  return apiWithRetry(() => axiosInstance.get(API_ENDPOINTS.WALLET));
}
