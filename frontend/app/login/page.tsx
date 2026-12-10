"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { LoginPage } from "nucleus-core-ts/fe";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { useApiActions } from "@/lib/api/hook";

export default function Login() {
  const router = useRouter();
  const store = useAuthGuardStore();
  const { LOGIN, ME, LOGOUT } = useApiActions();
  const searchParams = useSearchParams();
  const passwordChanged = searchParams.get("passwordChanged") === "1";
  const next = searchParams.get("next");
  const returnTo = next?.startsWith("/") && !next.startsWith("//") ? next : "/";

  return (
    <LoginPage
      title="Welcome back"
      subtitle={
        passwordChanged
          ? "Your password was changed. Sign in with your new password."
          : "Sign in to write posts, like and comment"
      }
      loginAction={LOGIN}
      meAction={ME}
      logoutAction={LOGOUT}
      showRememberMe
      showForgotPassword={false}
      showSignUp
      onSignUp={() => router.push("/register")}
      onSuccess={() => {
        store.setLoginChecked(false); // the header reloads the signed-in user
        router.push(returnTo);
      }}
      onLogout={() => router.refresh()}
    />
  );
}
