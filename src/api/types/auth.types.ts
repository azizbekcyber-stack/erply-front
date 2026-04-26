// Mirrors UserDetailsDTO and the auth request/response shapes from the
// Qatra ERP integration guide §6.1 and §7.

export type Role =
  | "ROLE_SUPER_ADMIN"
  | "ROLE_FACTORY_OWNER"
  | "ROLE_DIRECTOR"
  | "ROLE_ACCOUNTANT"
  | "ROLE_FLOOR_MANAGER"
  | "ROLE_OPERATOR"
  | "ROLE_BANK_VIEWER";

export interface UserDetailsDTO {
  id: number | null;
  email: string | null;
  phoneNumber: string | null;
  firstName: string | null;
  lastName: string | null;
  fullName: string | null;
  preferredLanguage: string | null;
  role: Role | null;
  isActive: boolean | null;
  isVerified: boolean | null;
  factoryId: number | null;
  factoryName: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface LoginRequest {
  emailOrPhone: string;
  otp: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserDetailsDTO;
}

export interface RegisterRequest {
  email: string;
  phoneNumber: string;
  firstName: string;
  lastName: string;
  password: string;
  preferredLanguage?: string;
}
