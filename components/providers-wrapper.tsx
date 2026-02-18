"use client";

import { ReduxProvider } from "@/redux/Provider";
import { AuthProvider } from "@/contexts/AuthContext";

export function ProvidersWrapper({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ReduxProvider>
        {children}
      </ReduxProvider>
    </AuthProvider>
  );
}



