import api, { clearToken, setRefreshToken, setToken } from "../api";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserDetailsDTO,
} from "../types";

export const authService = {
  login: async (payload: LoginRequest): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>("/auth/login", payload);
    // Side-effect: store tokens. Token I/O lives only inside this layer
    // so components and hooks never touch storage directly.
    setToken(data.token);
    setRefreshToken(data.refreshToken ?? null);
    return data;
  },

  register: async (payload: RegisterRequest): Promise<UserDetailsDTO> => {
    // Spec §6.1: register expects form-data (multipart). Building a FormData
    // lets axios set the correct Content-Type with boundary automatically.
    const form = new FormData();
    form.append("email", payload.email);
    form.append("phoneNumber", payload.phoneNumber);
    form.append("firstName", payload.firstName);
    form.append("lastName", payload.lastName);
    form.append("password", payload.password);
    if (payload.preferredLanguage) {
      form.append("preferredLanguage", payload.preferredLanguage);
    }
    const { data } = await api.post<UserDetailsDTO>("/auth/register", form, {
      // Let the browser set Content-Type with the multipart boundary.
      headers: { "Content-Type": undefined as unknown as string },
    });
    return data;
  },

  getMe: async (): Promise<UserDetailsDTO> => {
    const { data } = await api.get<UserDetailsDTO>("/auth/me");
    return data;
  },

  logout: (): void => {
    clearToken();
  },
};
