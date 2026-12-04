
"use client";

import { Suspense, type ReactNode } from "react";
import ReduxProvider from "@/redux/provider";
import QueryProvider from "./query-provider";
import AuthInitializer from "./auth-initializer";

export default function AppProviders({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0B1120] text-sm text-[#94A3B8]">
          Loading WorkSphere...
        </div>
      }
    >
      <ReduxProvider>
        <AuthInitializer />
        <QueryProvider>{children}</QueryProvider>
      </ReduxProvider>
    </Suspense>
  );
}
