import React from "react";
import { AppShell } from "@/components/AppShell";
import { getAppShellData } from "@/lib/shell-data";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { shellUser, cartItems, notifications, messages } = await getAppShellData();

  return (
    <AppShell
      user={shellUser}
      cartItems={cartItems}
      notifications={notifications}
      messages={messages}
    >
      {children}
    </AppShell>
  );
}
