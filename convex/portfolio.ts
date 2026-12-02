import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { INITIAL_PROFILE, INITIAL_PROJECTS } from "../src/data/initialPortfolio";

function assertAdmin(pin: string) {
  const expected = process.env.ADMIN_PIN || "0334";
  if (pin !== expected) {
    throw new Error("Unauthorized: Invalid Admin PIN");
  }
}

// Public read: resolves all storageIds to live CDN URLs
export const getPortfolio = query({
  args: {},
  handler: async (ctx) => {
    const profileDoc = await ctx.db.query("profile").first();
    const projectDocs = await ctx.db
      .query("projects")
      .withIndex("by_order")
      .collect();
    const assetDocs = await ctx.db.query("assets").order("desc").collect();

    const profile = profileDoc
      ? {
          ...profileDoc,
          resolvedAvatarUrl: profileDoc.avatarStorageId
            ? await ctx.storage.getUrl(profileDoc.avatarStorageId)
            : profileDoc.avatarUrl || "",
        }
      : null;

    const projects = await Promise.all(
      projectDocs.map(async (proj) => ({
        ...proj,
        images: await Promise.all(
          proj.images.map(async (img) => ({
            ...img,
            resolvedUrl: img.storageId
              ? (await ctx.storage.getUrl(img.storageId)) || img.url || ""
              : img.url || "",
          }))
        ),
      }))
    );

    const assets = await Promise.all(
      assetDocs.map(async (a) => ({
        ...a,
        url: (await ctx.storage.getUrl(a.storageId)) || "",
      }))
    );

    return { profile, projects, assets };
  },
});

// Auto-seed initial portfolio on first ever visit
export const seedIfEmpty = mutation({
  args: {},
  handler: async (ctx) => {
    const existingProfile = await ctx.db.query("profile").first();
    if (existingProfile) return false;

    const { adminPin: _unused, avatarAssetPath, ...cleanProfile } = INITIAL_PROFILE;
    await ctx.db.insert("profile", {
      ...cleanProfile,
      avatarUrl: avatarAssetPath,
    });

    for (let i = 0; i < INITIAL_PROJECTS.length; i++) {
      const p = INITIAL_PROJECTS[i];
      await ctx.db.insert("projects", {
        slug: p.id,
        title: p.title,
        category: p.category,
        year: p.year,
        badge: p.badge,
        description: p.description,
        tags: p.tags,
        order: i,
        images: p.images,
      });
    }
    return true;
  },
});

// Verify Admin PIN server-side
export const verifyAdminPin = mutation({
  args: { pin: v.string() },
  handler: async (_ctx, args) => {
    const expected = process.env.ADMIN_PIN || "0334";
    return args.pin === expected;
  },
});

// Step 1 of upload: get signed Convex storage upload URL
export const generateUploadUrl = mutation({
  args: { pin: v.string() },
  handler: async (ctx, args) => {
    assertAdmin(args.pin);
    return await ctx.storage.generateUploadUrl();
  },
});

// Step 2 of upload: save file metadata & attach to project/portrait
export const saveUploadedAssets = mutation({
  args: {
    pin: v.string(),
    target: v.string(), // "NEW" | "LIBRARY_ONLY" | "PORTRAIT" | project _id
    newProjectTitle: v.optional(v.string()),
    newProjectCategory: v.optional(v.string()),
    files: v.array(
      v.object({
        storageId: v.id("_storage"),
        name: v.string(),
        contentType: v.string(),
        size: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    assertAdmin(args.pin);

    for (const f of args.files) {
      await ctx.db.insert("assets", {
        storageId: f.storageId,
        name: f.name,
        contentType: f.contentType,
        size: f.size,
        createdAt: Date.now(),
      });
    }

    const newImages = args.files.map((f) => ({
      storageId: f.storageId,
      caption: f.name.replace(/\.[^/.]+$/, ""),
    }));

    if (args.target === "PORTRAIT" && args.files[0]) {
      const profile = await ctx.db.query("profile").first();
      if (profile) {
        await ctx.db.patch(profile._id, {
          avatarStorageId: args.files[0].storageId,
        });
      }
      return;
    }

    if (args.target === "NEW") {
      const all = await ctx.db.query("projects").collect();
      const minOrder = all.reduce((acc, p) => Math.min(acc, p.order), 0);
      await ctx.db.insert("projects", {
        slug: `proj_${Date.now()}`,
        title: args.newProjectTitle?.trim() || `New Drop (${args.files[0]?.name || "Assets"})`,
        category: args.newProjectCategory || "Brand & 3D",
        year: String(new Date().getFullYear()),
        badge: "NEW DROP",
        description: "Uploaded via 334 Portfolio Box Admin.",
        tags: [args.newProjectCategory || "Brand & 3D", "334 Creations"],
        order: minOrder - 1,
        images: newImages,
      });
      return;
    }

    if (args.target !== "LIBRARY_ONLY") {
      const proj = await ctx.db.get(args.target as any);
      if (proj && "images" in proj) {
        await ctx.db.patch(proj._id, {
          images: [...proj.images, ...newImages],
        });
      }
    }
  },
});

export const attachExistingAsset = mutation({
  args: {
    pin: v.string(),
    projectId: v.id("projects"),
    storageId: v.id("_storage"),
    caption: v.string(),
  },
  handler: async (ctx, args) => {
    assertAdmin(args.pin);
    const proj = await ctx.db.get(args.projectId);
    if (!proj) throw new Error("Project not found");
    await ctx.db.patch(proj._id, {
      images: [...proj.images, { storageId: args.storageId, caption: args.caption }],
    });
  },
});

export const deleteAsset = mutation({
  args: { pin: v.string(), assetId: v.id("assets") },
  handler: async (ctx, args) => {
    assertAdmin(args.pin);
    const asset = await ctx.db.get(args.assetId);
    if (!asset) return;

    await ctx.storage.delete(asset.storageId);
    await ctx.db.delete(args.assetId);

    // Clean references from any projects
    const projects = await ctx.db.query("projects").collect();
    for (const p of projects) {
      const filtered = p.images.filter((img) => img.storageId !== asset.storageId);
      if (filtered.length !== p.images.length) {
        await ctx.db.patch(p._id, { images: filtered });
      }
    }
  },
});

export const createEmptyProject = mutation({
  args: { pin: v.string() },
  handler: async (ctx, args) => {
    assertAdmin(args.pin);
    const all = await ctx.db.query("projects").collect();
    const minOrder = all.reduce((acc, p) => Math.min(acc, p.order), 0);
    await ctx.db.insert("projects", {
      slug: `proj_${Date.now()}`,
      title: "Untitled Creative Project",
      category: "Brand & 3D",
      year: String(new Date().getFullYear()),
      badge: "DRAFT",
      description: "Describe your concept, tools, and creative direction.",
      tags: ["334 Creations"],
      order: minOrder - 1,
      images: [],
    });
  },
});

export const updateProject = mutation({
  args: {
    pin: v.string(),
    projectId: v.id("projects"),
    title: v.string(),
    category: v.string(),
    year: v.string(),
    badge: v.string(),
    description: v.string(),
    tags: v.array(v.string()),
    images: v.array(
      v.object({
        storageId: v.optional(v.id("_storage")),
        url: v.optional(v.string()),
        caption: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    assertAdmin(args.pin);
    const { pin: _p, projectId, ...fields } = args;
    await ctx.db.patch(projectId, fields);
  },
});

export const deleteProject = mutation({
  args: { pin: v.string(), projectId: v.id("projects") },
  handler: async (ctx, args) => {
    assertAdmin(args.pin);
    await ctx.db.delete(args.projectId);
  },
});

export const updateProfile = mutation({
  args: {
    pin: v.string(),
    profileId: v.id("profile"),
    studioName: v.string(),
    tagline: v.string(),
    creatorName: v.string(),
    alias: v.string(),
    location: v.string(),
    role: v.string(),
    bio: v.string(),
    tools: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    assertAdmin(args.pin);
    const { pin: _p, profileId, ...fields } = args;
    await ctx.db.patch(profileId, fields);
  },
});