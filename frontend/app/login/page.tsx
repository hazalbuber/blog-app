"use client";

import { useRouter } from "next/navigation";
import { LoginPage } from "nucleus-core-ts/fe";
import { useApiActions } from "@/lib/api/hook";

export default function Login() {
  const router = useRouter();
  const { LOGIN, ME, LOGOUT } = useApiActions();

  return (
    <LoginPage
      title="Welcome back"
      subtitle="Sign in to write posts, like and comment"
      loginAction={LOGIN}
      meAction={ME}
      logoutAction={LOGOUT}
      showRememberMe
      // email and password login is not implemented yet, so we hide the forgot password link for now
      showForgotPassword={false}
      showSignUp
      onSignUp={() => router.push("/register")}
      onSuccess={() => router.push("/")}
      onLogout={() => router.refresh()}
    />
  );
}
