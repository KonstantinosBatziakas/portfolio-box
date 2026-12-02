import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { motion } from "framer-motion";
import {
  Package,
  SlidersHorizontal,
  MapPin,
  ArrowUpRight,
  Layers,
  ImagePlus,
  Loader2,
} from "lucide-react";
import { CATEGORIES, INITIAL_PROFILE } from "./data/initialPortfolio";
import UnboxingCover from "./components/UnboxingCover";
import ProjectModal from "./components/ProjectModal";
import AdminPanel from "./components/AdminPanel";

export default function App() {
  const [boxOpened, setBoxOpened] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All Goods");
  const [selectedProject, setSelectedProject] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const data = useQuery(api.portfolio.getPortfolio);
  const seedIfEmpty = useMutation(api.portfolio.seedIfEmpty);

  // Auto-seed Convex database on very first visit
  useEffect(() => {
    if (data && !data.profile) {
      seedIfEmpty();
    }
  }, [data, seedIfEmpty]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        setAdminOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!data || !data.profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 font-mono-tech text-xs">
        <Loader2 className="w-7 h-7 animate-spin text-[#ff4d2d]" />
        <span>UNPACKING 334 PORTFOLIO BOX...</span>
      </div>
    );
  }

  const profile = data.profile || INITIAL_PROFILE;
  const projects = data.projects || [];
  const assets = data.assets || [];

  const filteredProjects =
    activeCategory === "All Goods"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  if (!boxOpened) {
    return (
      <>
        <UnboxingCover
          profile={profile}
          projectCount={projects.length}
          onOpen={() => setBoxOpened(true)}
        />
        <button
          onClick={() => setAdminOpen(true)}
          className="fixed bottom-4 right-4 bg-[#171614] text-white font-mono-tech text-xs px-3.5 py-2 rounded-full border-2 border-[#171614] shadow-lg hover:bg-[#ff4d2d] transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" /> Admin
        </button>
        {adminOpen && (
          <AdminPanel
            profile={profile}
            projects={projects}
            assets={assets}
            onClose={() => setAdminOpen(false)}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-30 bg-[#eae4d7]/90 backdrop-blur-md border-b-2 border-[#171614]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setBoxOpened(false)}
              className="inline-flex items-center gap-2 bg-[#d7b98e] border-2 border-[#171614] px-3 py-1.5 rounded-lg font-mono-tech text-xs font-bold hover:bg-[#ff4d2d] hover:text-white transition-colors cursor-pointer"
            >
              <Package className="w-4 h-4" /> SEAL BOX
            </button>
            <span className="font-display font-extrabold text-lg hidden sm:inline">
              {profile.studioName}
            </span>
          </div>

          <button
            onClick={() => setAdminOpen(true)}
            className="inline-flex items-center gap-2 bg-[#171614] text-white border-2 border-[#171614] px-4 py-1.5 rounded-lg font-mono-tech text-xs font-bold hover:bg-[#ff4d2d] transition-colors cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" /> Admin / Drop Assets
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 space-y-10">
        {/* About / Packing Slip */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <div className="lg:col-span-8 bg-[#fffaf0] border-2 border-[#171614] box-shadow-hard rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono-tech text-xs bg-[#ff4d2d] text-white px-3 py-1 rounded-full font-bold">
                UNBOXED // LIVE CLOUD PORTFOLIO
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tech text-xs text-[#595349]">
                <MapPin className="w-3.5 h-3.5" /> {profile.location}
              </span>
            </div>

            <div>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
                {profile.creatorName}{" "}
                <span className="text-[#ff4d2d]">({profile.alias})</span>
              </h1>
              <p className="font-mono-tech text-xs sm:text-sm uppercase tracking-wider text-[#665f54] mt-2">
                {profile.role}
              </p>
              <p className="mt-4 text-[#2e2b27] leading-relaxed max-w-2xl">{profile.bio}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(profile.tools || []).map((tool) => (
                <span
                  key={tool}
                  className="font-mono-tech text-xs bg-[#efe6d4] border border-[#171614] px-3 py-1 rounded-lg"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#d7b98e] border-2 border-[#171614] box-shadow-hard rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="aspect-[4/3] rounded-xl border-2 border-[#171614] bg-[#171614] overflow-hidden flex items-center justify-center">
              <CardThumbnail
                src={profile.resolvedAvatarUrl}
                alt={profile.creatorName}
                fallbackLabel="Portrait / Drop in Admin"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(profile.socials || []).map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[#fffaf0] border-2 border-[#171614] rounded-lg px-3 py-2 font-mono-tech text-xs font-bold flex items-center justify-between hover:bg-[#171614] hover:text-white transition-colors"
                >
                  {s.label}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Category Filter Tabs */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-xl font-mono-tech text-xs font-bold border-2 transition-all cursor-pointer ${
                    activeCategory === cat
                      ? "bg-[#171614] text-white border-[#171614] box-shadow-hard-sm"
                      : "bg-[#fffaf0] border-[#171614] hover:bg-[#f4ebd9]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="font-mono-tech text-xs text-[#615b52]">
              Showing {filteredProjects.length} item(s)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project, index) => {
              const firstImg = project.images?.[0];
              const thumbSrc = firstImg?.resolvedUrl || firstImg?.url || "";
              return (
                <motion.article
                  key={project._id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  onClick={() => setSelectedProject(project)}
                  className="group cursor-pointer bg-[#fffaf0] border-2 border-[#171614] box-shadow-hard rounded-2xl overflow-hidden hover:-translate-y-1 transition-transform flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-[#171614] border-b-2 border-[#171614] overflow-hidden">
                    <CardThumbnail
                      src={thumbSrc}
                      alt={project.title}
                      fallbackLabel={project.title}
                    />
                    <div className="absolute top-3 left-3 bg-[#fffaf0] border border-[#171614] px-2.5 py-0.5 rounded font-mono-tech text-[10px] font-bold">
                      {project.badge}
                    </div>
                    <div className="absolute bottom-3 right-3 bg-[#171614]/85 text-white px-2.5 py-1 rounded-full font-mono-tech text-[10px] inline-flex items-center gap-1">
                      <Layers className="w-3 h-3" /> {project.images?.length || 0}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="font-mono-tech text-[11px] text-[#ff4d2d] font-bold uppercase">
                        {project.category} • {project.year}
                      </div>
                      <h3 className="font-display text-xl font-extrabold mt-1 group-hover:text-[#ff4d2d] transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-sm text-[#4a453e] mt-2 line-clamp-2">
                        {project.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {(project.tags || []).slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="font-mono-tech text-[10px] bg-[#efe6d4] border border-[#171614]/40 px-2 py-0.5 rounded"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>
      </main>

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}

      {adminOpen && (
        <AdminPanel
          profile={profile}
          projects={projects}
          assets={assets}
          onClose={() => setAdminOpen(false)}
        />
      )}
    </div>
  );
}
function CardThumbnail({ src, alt, fallbackLabel }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#23211e] to-[#121110] text-[#d7b98e]">
        <span className="font-display font-bold text-sm">{fallbackLabel}</span>
        <span className="font-mono-tech text-[10px] opacity-65 mt-1">
          Drop image in Cloud Admin
        </span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
    />
  );
}