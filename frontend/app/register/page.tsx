"use client";

import { useRouter } from "next/navigation";
import { RegisterPage } from "nucleus-core-ts/fe";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { config } from "@/lib/api/config";
import { useApiActions } from "@/lib/api/hook";

const { passwordPolicy, register } = config.authentication;

export default function Register() {
  const router = useRouter();
  const store = useAuthGuardStore();
  const { REGISTER } = useApiActions();

  return (
    <RegisterPage
      title="Create your account"
      subtitle="Join and start writing"
      registerAction={REGISTER}
      config={{ passwordPolicy, register }}
      showSignIn
      showTerms={false}
      onSignIn={() => router.push("/login")}
      onSuccess={() => {
        // Registration also signs the user in, so the header reloads the user.
        store.setLoginChecked(false);
        router.push("/");
      }}
    />
  );
}
