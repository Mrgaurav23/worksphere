import type { ReactNode } from "react";

import ProtectedRoute from "@/components/shared/protected-route";
import AppLayout from "@/components/layout/app-layout";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <ProtectedRoute>
      <AppLayout title="Dashboard">
        {children}
      </AppLayout>
    </ProtectedRoute>
  );
}
