"use node";

import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { sendNotification, setVapidDetails } from "web-push";

export const sendTest = action({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Harus login untuk mengirim notifikasi.");

    const subscriptions = await ctx.runQuery(internal.push.listForUser, { userId: identity.subject });
    if (subscriptions.length === 0) return { sent: 0 };

    setVapidDetails(process.env.VAPID_SUBJECT!, process.env.VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
    const payload = JSON.stringify({
      title: "Afia Care",
      body: "Notifikasi tes dari portal karyawan.",
      url: "/d",
    });

    let sent = 0;
    for (const subscription of subscriptions) {
      try {
        await sendNotification(
          { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
          payload,
        );
        sent++;
      } catch (error) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await ctx.runMutation(internal.push.removeSubscription, { id: subscription._id });
        }
      }
    }
    return { sent };
  },
});
