"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type AuthPayload = {
  accessToken: string;
  refreshToken?: string | null;
  user?: any;
  tenant?: any;
};

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: any | null;
  tenant: any | null;
  setAuth: (data: AuthPayload) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      tenant: null,

      setAuth: (data) =>
        set({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken ?? null,
          user: data.user ?? null,
          tenant: data.tenant ?? null,
        }),

      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          tenant: null,
        }),
    }),
    {
      name: "auth-storage",
    },
  ),
);
