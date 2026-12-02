import type { Metadata, Viewport } from "next";
import { BottomNav } from "@/components/user-portal/bottom-nav";
import { ServiceWorkerRegistrar } from "@/components/user-portal/push-notifications";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Afia Care", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#a32225",
};

export default function UserPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-svh bg-muted/40">
      <ServiceWorkerRegistrar />
      <div className="mx-auto flex min-h-svh w-full max-w-[430px] flex-col border-x bg-background shadow-sm">
        <main className="flex-1 bg-[#faf9f8] pb-20">{children}</main>
        <BottomNav />
      </div>
    </div>
  );
}
