"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/redux/hooks";

interface ProtectedRouteProps {
  children: ReactNode;
  redirectTo?: string;
}

export default function ProtectedRoute({
  children,
  redirectTo = "/login",
}: ProtectedRouteProps) {
  const router = useRouter();
  const [hasMounted, setHasMounted] = useState(false);

  const { isAuthenticated, isInitialized } = useAppSelector(
    (state) => state.auth
  );

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (hasMounted && isInitialized && !isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [hasMounted, isAuthenticated, isInitialized, redirectTo, router]);

  if (!hasMounted || !isInitialized || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1120]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#334155] border-t-[#0D8BFF]" />
      </div>
    );
  }

  return <>{children}</>;
}
