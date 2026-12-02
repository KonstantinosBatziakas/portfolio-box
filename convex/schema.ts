import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  profile: defineTable({
    studioName: v.string(),
    tagline: v.string(),
    creatorName: v.string(),
    alias: v.string(),
    location: v.string(),
    role: v.string(),
    bio: v.string(),
    tools: v.array(v.string()),
    avatarStorageId: v.optional(v.id("_storage")),
    avatarUrl: v.optional(v.string()),
    socials: v.array(
      v.object({
        label: v.string(),
        url: v.string(),
      })
    ),
  }),

  projects: defineTable({
    slug: v.string(),
    title: v.string(),
    category: v.string(),
    year: v.string(),
    badge: v.string(),
    description: v.string(),
    tags: v.array(v.string()),
    order: v.number(),
    images: v.array(
      v.object({
        storageId: v.optional(v.id("_storage")),
        url: v.optional(v.string()),
        caption: v.string(),
      })
    ),
  }).index("by_order", ["order"]),

  assets: defineTable({
    storageId: v.id("_storage"),
    name: v.string(),
    contentType: v.string(),
    size: v.number(),
    createdAt: v.number(),
  }),
});