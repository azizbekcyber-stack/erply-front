import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserDetailsDTO,
} from "../types";
import { getToken } from "../api";

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

export const useMeQuery = () =>
  useQuery<UserDetailsDTO>({
    queryKey: authKeys.me(),
    queryFn: authService.getMe,
    enabled: !!getToken(),
    staleTime: 5 * 60_000,
  });

export const useLoginMutation = () => {
  const qc = useQueryClient();
  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: authService.login,
    onSuccess: (data) => {
      // Seed the cache with the user that came back in the login response
      qc.setQueryData(authKeys.me(), data.user);
    },
  });
};

export const useRegisterMutation = () =>
  useMutation<UserDetailsDTO, Error, RegisterRequest>({
    mutationFn: authService.register,
  });

/**
 * Logout is a local-only side effect (no backend endpoint), so this isn't
 * strictly a mutation, but we expose it as a hook to keep components free
 * of any direct service or storage calls.
 */
export const useLogout = () => {
  const qc = useQueryClient();
  return () => {
    authService.logout();
    qc.clear();
  };
};
