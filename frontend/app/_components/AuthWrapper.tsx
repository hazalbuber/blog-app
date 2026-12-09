"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  type AuthGuardConfig,
  LoginChecker,
  type MeResponseData,
} from "nucleus-core-ts/fe/auth";
import { useApiActions } from "@/lib/api/hook";

const AUTH_CONFIG: Omit<AuthGuardConfig, "fetchUser"> = {
  unauthPaths: ["/login", "/register"],
  publicPaths: ["/", "/posts"],
  loginPath: "/login",
  globalRoleGate: [],
  routeRequirements: {},
  loadingComponent: <p className="p-8 text-center">Loading…</p>,
};

type AuthWrapperProps = {
  children: React.ReactNode;
};

export function AuthWrapper({ children }: AuthWrapperProps) {
  const actions = useApiActions();
  const pathname = usePathname();
  const router = useRouter();

  const config: AuthGuardConfig = {
    ...AUTH_CONFIG,
    fetchUser: ({ onSuccess, onError }) => {
      actions.ME.start({
        payload: undefined,
        onAfterHandle: (data) => {
          const d = data.data;
          if (d) {
            onSuccess(d as unknown as MeResponseData);
          } else {
            onError(new Error("Empty /auth/me response"));
          }
        },
        onErrorHandle: (error, code) => {
          onError(error, code ?? undefined);
        },
      });
    },
  };

  return (
    <LoginChecker config={config} pathname={pathname} onNavigate={router.push}>
      {children}
    </LoginChecker>
  );
}
