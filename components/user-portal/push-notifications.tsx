"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useAction, useMutation } from "convex/react";
import { toast } from "sonner";
import { Bell } from "@keyline-icons/react/fill";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/d/sw.js", { scope: "/d/" }).catch(() => {});
  }, []);
  return null;
}

export function PushNotificationControl() {
  const subscribe = useMutation(api.push.subscribe);
  const unsubscribe = useMutation(api.push.unsubscribe);
  const sendTest = useAction(api.pushNode.sendTest);
  const supported = useSyncExternalStore(
    () => () => {},
    () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && !!PUBLIC_KEY,
    () => false,
  );
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supported) return;
    navigator.serviceWorker.ready.then(async (registration) => {
      setPermission(Notification.permission);
      setSubscribed(!!(await registration.pushManager.getSubscription()));
    });
  }, [supported]);

  const enable = async () => {
    setBusy(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== "granted") return toast.error("Izin notifikasi ditolak.");
      const registration = await navigator.serviceWorker.ready;
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(PUBLIC_KEY!),
        }));
      const json = subscription.toJSON();
      await subscribe({ endpoint: json.endpoint!, p256dh: json.keys!.p256dh!, auth: json.keys!.auth! });
      setSubscribed(true);
      toast.success("Notifikasi aktif di perangkat ini.");
    } catch {
      toast.error("Gagal mengaktifkan notifikasi.");
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await unsubscribe({ endpoint: subscription.endpoint });
        await subscription.unsubscribe();
      }
      setSubscribed(false);
      toast.success("Notifikasi dimatikan di perangkat ini.");
    } catch {
      toast.error("Gagal mematikan notifikasi.");
    } finally {
      setBusy(false);
    }
  };

  const test = async () => {
    setBusy(true);
    try {
      const { sent } = await sendTest({});
      toast.success(sent > 0 ? `Notifikasi tes terkirim ke ${sent} perangkat.` : "Belum ada perangkat terdaftar.");
    } catch {
      toast.error("Gagal mengirim notifikasi tes.");
    } finally {
      setBusy(false);
    }
  };

  if (!supported) {
    return (
      <p className="text-sm text-muted-foreground">
        Perangkat ini belum mendukung notifikasi push. Di iPhone, pasang aplikasi ke Layar Utama dulu (iOS 16.4 ke atas).
      </p>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-base font-medium">Notifikasi push</p>
        <p className="text-sm text-muted-foreground">
          {permission === "denied"
            ? "Diblokir di pengaturan browser."
            : subscribed
              ? "Aktif di perangkat ini."
              : "Belum aktif di perangkat ini."}
        </p>
      </div>
      {subscribed ? (
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" onClick={test} disabled={busy}>
            Tes
          </Button>
          <Button variant="ghost" onClick={disable} disabled={busy}>
            Matikan
          </Button>
        </div>
      ) : (
        <Button onClick={enable} disabled={busy || permission === "denied"} className="shrink-0">
          <Bell />
          Aktifkan
        </Button>
      )}
    </div>
  );
}
