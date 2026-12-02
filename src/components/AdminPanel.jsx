import { useState, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  X,
  UploadCloud,
  Plus,
  Trash2,
  Download,
  Lock,
  Check,
  FolderPlus,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";
import { CATEGORIES } from "../data/initialPortfolio";
import { optimizeImageForUpload } from "../utils/imageOptimizer";

export default function AdminPanel({ profile, projects, assets, onClose }) {
  const [pin, setPin] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [activeTab, setActiveTab] = useState("upload");
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [targetProjectId, setTargetProjectId] = useState(projects[0]?._id || "NEW");
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [newProjectCat, setNewProjectCat] = useState("Brand & 3D");
  const [statusMsg, setStatusMsg] = useState("");
  const fileInputRef = useRef(null);

  const verifyPinMut = useMutation(api.portfolio.verifyAdminPin);
  const generateUploadUrl = useMutation(api.portfolio.generateUploadUrl);
  const saveUploadedAssets = useMutation(api.portfolio.saveUploadedAssets);
  const attachExistingAsset = useMutation(api.portfolio.attachExistingAsset);
  const deleteAssetMut = useMutation(api.portfolio.deleteAsset);
  const createEmptyProject = useMutation(api.portfolio.createEmptyProject);
  const updateProjectMut = useMutation(api.portfolio.updateProject);
  const deleteProjectMut = useMutation(api.portfolio.deleteProject);
  const updateProfileMut = useMutation(api.portfolio.updateProfile);

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3500);
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const ok = await verifyPinMut({ pin });
      if (ok) {
        setUnlocked(true);
        setPinError(false);
      } else {
        setPinError(true);
      }
    } finally {
      setVerifying(false);
    }
  };

  const processFiles = async (fileList) => {
    const validFiles = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (!validFiles.length) return;

    setUploading(true);
    try {
      const uploadedMeta = [];
      for (const rawFile of validFiles) {
        const optimized = await optimizeImageForUpload(rawFile);
        const postUrl = await generateUploadUrl({ pin });
        const res = await fetch(postUrl, {
          method: "POST",
          headers: { "Content-Type": optimized.type },
          body: optimized,
        });
        if (!res.ok) throw new Error("Upload failed");
        const { storageId } = await res.json();
        uploadedMeta.push({
          storageId,
          name: optimized.name,
          contentType: optimized.type,
          size: optimized.size,
        });
      }

      await saveUploadedAssets({
        pin,
        target: targetProjectId,
        newProjectTitle: targetProjectId === "NEW" ? newProjectTitle : undefined,
        newProjectCategory: targetProjectId === "NEW" ? newProjectCat : undefined,
        files: uploadedMeta,
      });

      if (targetProjectId === "NEW") setNewProjectTitle("");
      notify(`Uploaded ${uploadedMeta.length} asset(s) to Convex Cloud!`);
    } catch (err) {
      notify(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    await processFiles(e.dataTransfer.files);
  };

  const handleExportJson = () => {
    const payload = { exportedAt: new Date().toISOString(), profile, projects, assets };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `334-cloud-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Exported JSON snapshot!");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-[#fffaf0] border-2 border-[#171614] box-shadow-hard rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#171614] text-[#eae4d7] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="bg-[#ff4d2d] text-white font-mono-tech text-xs px-2.5 py-1 rounded font-bold">
              CLOUD ADMIN
            </span>
            <h2 className="font-display text-lg font-bold">334 Creations — Live Asset Manager</h2>
          </div>
          <div className="flex items-center gap-3">
            {statusMsg && (
              <span className="hidden sm:inline-flex items-center gap-1 bg-[#22c55e] text-black font-mono-tech text-xs px-3 py-1 rounded-full font-bold">
                <Check className="w-3.5 h-3.5" /> {statusMsg}
              </span>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg border border-white/25 hover:bg-white hover:text-black cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="p-10 flex flex-col items-center justify-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#efe6d4] border-2 border-[#171614] flex items-center justify-center">
              <Lock className="w-7 h-7" />
            </div>
            <h3 className="font-display text-2xl font-bold">Unlock Cloud Admin</h3>
            <p className="font-mono-tech text-xs text-[#6b655c]">
              Verified server-side via Convex (Default: 0334)
            </p>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter Admin PIN"
              autoFocus
              className="border-2 border-[#171614] rounded-xl px-4 py-2.5 font-mono-tech text-center tracking-widest bg-white"
            />
            {pinError && <p className="text-xs text-[#ff4d2d] font-mono-tech">Incorrect PIN</p>}
            <button
              type="submit"
              disabled={verifying}
              className="bg-[#ff4d2d] text-white border-2 border-[#171614] box-shadow-hard-sm px-6 py-2.5 rounded-xl font-bold cursor-pointer"
            >
              {verifying ? "Checking..." : "Unlock Box Manager"}
            </button>
          </form>
        ) : (
          <>
            <div className="border-b-2 border-[#171614] bg-[#f4ebd9] px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {[
                  { id: "upload", label: "Drag & Drop Upload" },
                  { id: "projects", label: `Projects (${projects.length})` },
                  { id: "profile", label: "Profile & Label" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg font-mono-tech text-xs font-bold border-2 cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-[#171614] text-white border-[#171614]"
                        : "bg-white border-[#171614]/30 hover:border-[#171614]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-[#171614] rounded-lg font-mono-tech text-xs font-bold hover:bg-[#efe6d4] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export JSON
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-6">
              {activeTab === "upload" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#f7efe0] border-2 border-[#171614] rounded-xl p-4">
                    <div>
                      <label className="block font-mono-tech text-[11px] font-bold mb-1">
                        DESTINATION FOR DROPPED FILES:
                      </label>
                      <select
                        value={targetProjectId}
                        onChange={(e) => setTargetProjectId(e.target.value)}
                        className="w-full border-2 border-[#171614] rounded-lg px-3 py-2 bg-white text-sm"
                      >
                        <option value="NEW">+ Create New Project from Drop</option>
                        <option value="PORTRAIT">Set as My Profile Portrait</option>
                        <option value="LIBRARY_ONLY">Cloud Asset Library Only</option>
                        {projects.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    {targetProjectId === "NEW" && (
                      <>
                        <div>
                          <label className="block font-mono-tech text-[11px] font-bold mb-1">
                            NEW PROJECT TITLE
                          </label>
                          <input
                            type="text"
                            value={newProjectTitle}
                            onChange={(e) => setNewProjectTitle(e.target.value)}
                            placeholder="e.g. SOLNE Drop 02"
                            className="w-full border-2 border-[#171614] rounded-lg px-3 py-2 bg-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block font-mono-tech text-[11px] font-bold mb-1">
                            CATEGORY
                          </label>
                          <select
                            value={newProjectCat}
                            onChange={(e) => setNewProjectCat(e.target.value)}
                            className="w-full border-2 border-[#171614] rounded-lg px-3 py-2 bg-white text-sm"
                          >
                            {CATEGORIES.filter((c) => c !== "All Goods").map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Cloud Dropzone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => !uploading && fileInputRef.current?.click()}
                    className={`border-3 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                      isDragging
                        ? "border-[#ff4d2d] bg-[#ff4d2d]/10 scale-[1.01]"
                        : "border-[#171614] bg-[#fffdf7] hover:bg-[#f7efe0]"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => processFiles(e.target.files)}
                      className="hidden"
                    />
                    {uploading ? (
                      <Loader2 className="w-12 h-12 mx-auto mb-3 text-[#ff4d2d] animate-spin" />
                    ) : (
                      <UploadCloud className="w-12 h-12 mx-auto mb-3 text-[#ff4d2d]" />
                    )}
                    <p className="font-display text-xl font-bold">
                      {uploading
                        ? "Optimizing & Uploading to Convex Cloud..."
                        : "Drag & Drop Portfolio Images Here"}
                    </p>
                    <p className="font-mono-tech text-xs text-[#6b655c] mt-1">
                      Auto-converted to crisp WebP • Live across all devices immediately
                    </p>
                  </div>

                  {/* Cloud Library */}
                  <div>
                    <h4 className="font-mono-tech text-xs font-bold uppercase mb-3 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" /> Cloud Asset Library ({assets.length})
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                      {assets.map((asset) => (
                        <div
                          key={asset._id}
                          className="border-2 border-[#171614] rounded-xl overflow-hidden bg-white flex flex-col"
                        >
                          <img src={asset.url} alt={asset.name} className="w-full h-28 object-cover" />
                          <div className="p-2 space-y-1.5 text-[11px] font-mono-tech">
                            <div className="flex items-center justify-between gap-1">
                              <span className="truncate">{asset.name}</span>
                              <button
                                onClick={async () => {
                                  await deleteAssetMut({ pin, assetId: asset._id });
                                  notify("Deleted from cloud storage");
                                }}
                                className="text-[#ff4d2d] hover:scale-110 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {targetProjectId !== "NEW" &&
                              targetProjectId !== "LIBRARY_ONLY" &&
                              targetProjectId !== "PORTRAIT" && (
                                <button
                                  onClick={async () => {
                                    await attachExistingAsset({
                                      pin,
                                      projectId: targetProjectId,
                                      storageId: asset.storageId,
                                      caption: asset.name.replace(/\.[^/.]+$/, ""),
                                    });
                                    notify("Attached to selected project!");
                                  }}
                                  className="w-full bg-[#efe6d4] hover:bg-[#171614] hover:text-white border border-[#171614] rounded py-0.5 text-[10px] font-bold cursor-pointer"
                                >
                                  + Attach to Project
                                </button>
                              )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "projects" && (
                <div className="space-y-4">
                  <button
                    onClick={async () => {
                      await createEmptyProject({ pin });
                      notify("Created blank project!");
                    }}
                    className="inline-flex items-center gap-2 bg-[#ff4d2d] text-white border-2 border-[#171614] box-shadow-hard-sm px-4 py-2 rounded-xl font-bold text-sm cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4" /> Add Empty Project
                  </button>

                  {projects.map((proj) => (
                    <ProjectEditorRow
                      key={proj._id}
                      project={proj}
                      pin={pin}
                      onSave={async (updated) => {
                        await updateProjectMut({ pin, projectId: proj._id, ...updated });
                        notify("Project saved to cloud!");
                      }}
                      onDelete={async () => {
                        await deleteProjectMut({ pin, projectId: proj._id });
                        notify("Project deleted");
                      }}
                      onGoUpload={() => {
                        setTargetProjectId(proj._id);
                        setActiveTab("upload");
                      }}
                    />
                  ))}
                </div>
              )}

              {activeTab === "profile" && profile && (
                <ProfileEditor
                  profile={profile}
                  onSave={async (fields) => {
                    await updateProfileMut({ pin, profileId: profile._id, ...fields });
                    notify("Profile updated live!");
                  }}
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ProjectEditorRow({ project, onSave, onDelete, onGoUpload }) {
  const [title, setTitle] = useState(project.title);
  const [category, setCategory] = useState(project.category);
  const [year, setYear] = useState(project.year);
  const [badge, setBadge] = useState(project.badge);
  const [description, setDescription] = useState(project.description);

  const cleanImages = (project.images || []).map(({ storageId, url, caption }) => ({
    ...(storageId ? { storageId } : {}),
    ...(url ? { url } : {}),
    caption,
  }));

  return (
    <div className="border-2 border-[#171614] rounded-xl p-4 bg-white space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="font-display font-bold text-lg border-b border-transparent focus:border-[#171614] outline-none flex-1 min-w-[220px]"
        />
        <div className="flex items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-[#171614] rounded-lg px-2 py-1 text-xs font-mono-tech"
          >
            {CATEGORIES.filter((c) => c !== "All Goods").map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            onClick={() =>
              onSave({
                title,
                category,
                year,
                badge,
                description,
                tags: project.tags || [],
                images: cleanImages,
              })
            }
            className="px-3 py-1 bg-[#171614] text-white rounded-lg font-mono-tech text-xs font-bold hover:bg-[#22c55e] hover:text-black cursor-pointer"
          >
            Save
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 text-[#ff4d2d] border border-[#ff4d2d] rounded-lg hover:bg-[#ff4d2d] hover:text-white cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <textarea
        value={description}
        rows={2}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full text-sm border border-[#171614]/25 rounded-lg p-2"
      />

      <div className="flex items-center justify-between text-xs font-mono-tech text-[#6b655c]">
        <span>{project.images?.length || 0} images attached</span>
        <button
          onClick={onGoUpload}
          className="inline-flex items-center gap-1 text-[#171614] underline font-bold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Drop images into this project
        </button>
      </div>
    </div>
  );
}

function ProfileEditor({ profile, onSave }) {
  const [form, setForm] = useState({
    studioName: profile.studioName,
    tagline: profile.tagline,
    creatorName: profile.creatorName,
    alias: profile.alias,
    location: profile.location,
    role: profile.role,
    bio: profile.bio,
    tools: profile.tools || [],
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border-2 border-[#171614] rounded-xl p-5">
      {[
        ["studioName", "Studio Name"],
        ["tagline", "Tagline"],
        ["creatorName", "Creator Name"],
        ["alias", "Alias / Tag"],
        ["location", "Location"],
        ["role", "Role / Headline"],
      ].map(([key, label]) => (
        <div key={key}>
          <label className="block font-mono-tech text-[11px] font-bold mb-1">{label}</label>
          <input
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            className="w-full border-2 border-[#171614] rounded-lg px-3 py-2 text-sm"
          />
        </div>
      ))}
      <div className="sm:col-span-2">
        <label className="block font-mono-tech text-[11px] font-bold mb-1">Bio</label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="w-full border-2 border-[#171614] rounded-lg px-3 py-2 text-sm"
        />
      </div>
      <div className="sm:col-span-2 flex justify-end">
        <button
          onClick={() => onSave(form)}
          className="bg-[#ff4d2d] text-white border-2 border-[#171614] box-shadow-hard-sm px-5 py-2 rounded-xl font-bold text-sm cursor-pointer"
        >
          Save Profile to Cloud
        </button>
      </div>
    </div>
  );
}