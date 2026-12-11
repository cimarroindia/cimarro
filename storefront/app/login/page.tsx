import * as React from "react";
import { LoginForm } from "@/components/shared/LoginForm";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-white text-black py-10 md:py-16">
      <div className="container max-w-md">
        <React.Suspense fallback={null}>
          <LoginForm />
        </React.Suspense>
      </div>
    </main>
  );
}
