import { apiRequest } from "./api";
import type { User } from "../types/api";

interface LoginResponse {
  token: string;
  user: User;
  message: string;
}

interface RegisterResponse {
  user: User;
  message: string;
}

export function login(email: string, password: string) {
  return apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function register(name: string, email: string, password: string) {
  return apiRequest<RegisterResponse>("/auth/register", {
    method: "POST",
    body: { name, email, password },
  });
}
