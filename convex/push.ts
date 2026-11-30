import { v } from "convex/values";
import { internalMutation, internalQuery, mutation } from "./_generated/server";

export const subscribe = mutation({
  args: { endpoint: v.string(), p256dh: v.string(), auth: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Harus login untuk mengaktifkan notifikasi.");
    const existing = await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_endpoint", (q) => q.eq("endpoint", args.endpoint))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { userId: identity.subject, p256dh: args.p256dh, auth: args.auth });
      return;
    }
    await ctx.db.insert("pushSubscriptions", { ...args, userId: identity.subject, createdAt: Date.now() });
  },
});

export const unsubscribe = mutation({
  args: { endpoint: v.string() },
  handler: async (ctx, { endpoint }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Harus login untuk mengubah notifikasi.");
    const existing = await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_endpoint", (q) => q.eq("endpoint", endpoint))
      .unique();
    if (existing && existing.userId === identity.subject) await ctx.db.delete(existing._id);
  },
});

export const listForUser = internalQuery({
  args: { userId: v.string() },
  handler: (ctx, { userId }) =>
    ctx.db.query("pushSubscriptions").withIndex("by_user", (q) => q.eq("userId", userId)).collect(),
});

export const removeSubscription = internalMutation({
  args: { id: v.id("pushSubscriptions") },
  handler: (ctx, { id }) => ctx.db.delete(id),
});
