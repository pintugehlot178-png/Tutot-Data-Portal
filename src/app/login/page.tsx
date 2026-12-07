import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { getAdminCredentials } from "@/lib/auth";

export default function LoginPage() {
  const { isUsingDefaultPassword } = getAdminCredentials();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-100 px-4 py-12">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            Loading login...
          </div>
        }
      >
        <LoginForm isUsingDefaultPassword={isUsingDefaultPassword} />
      </Suspense>
    </div>
  );
}
