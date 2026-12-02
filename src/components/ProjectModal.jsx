import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ImageOff } from "lucide-react";

export default function ProjectModal({ project, onClose }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [project?._id]);

  if (!project) return null;

  const images = project.images || [];
  const current = images[idx];
  const currentSrc = current?.resolvedUrl || current?.url || "";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      >
        <motion.div
          initial={{ scale: 0.94, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#fffaf0] border-2 border-[#171614] box-shadow-hard rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        >
          <div className="sticky top-0 z-10 bg-[#fffaf0] border-b-2 border-[#171614] px-5 py-4 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase text-[#ff4d2d] font-bold">
                <span>{project.category}</span>
                <span>•</span>
                <span>{project.year}</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold">{project.title}</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 border-2 border-[#171614] rounded-lg hover:bg-[#171614] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 space-y-5">
            {images.length > 0 ? (
              <div className="relative bg-[#171614] rounded-xl border-2 border-[#171614] overflow-hidden">
                <div className="w-full aspect-[16/10] flex items-center justify-center bg-[#101010] p-2">
                  <ModalImage
                    key={`${idx}-${currentSrc}`}
                    src={currentSrc}
                    alt={current?.caption || project.title}
                  />
                </div>

                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setIdx((idx - 1 + images.length) % images.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 bg-[#fffaf0] border-2 border-[#171614] p-2 rounded-full box-shadow-hard-sm hover:bg-[#ff4d2d] hover:text-white cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setIdx((idx + 1) % images.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-[#fffaf0] border-2 border-[#171614] p-2 rounded-full box-shadow-hard-sm hover:bg-[#ff4d2d] hover:text-white cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                <div className="bg-[#171614] text-[#eae4d7] px-4 py-2.5 flex items-center justify-between font-mono-tech text-xs">
                  <span>{current?.caption || "Project Preview"}</span>
                  <span>
                    {idx + 1} / {images.length}
                  </span>
                </div>
              </div>
            ) : (
              <div className="h-56 border-2 border-dashed border-[#171614]/40 rounded-xl flex flex-col items-center justify-center text-[#787065]">
                <ImageOff className="w-8 h-8 mb-2" />
                <span className="font-mono-tech text-xs">No images yet — drop in Admin Panel</span>
              </div>
            )}

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => {
                  const thumbUrl = img.resolvedUrl || img.url || "";
                  return (
                    <button
                      key={`${i}-${thumbUrl}`}
                      onClick={() => setIdx(i)}
                      className={`shrink-0 w-20 h-14 rounded-lg border-2 overflow-hidden cursor-pointer ${
                        i === idx
                          ? "border-[#ff4d2d] ring-2 ring-[#ff4d2d]/30"
                          : "border-[#171614]/40 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <ModalImage
                        src={thumbUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            <div className="space-y-4">
              <p className="text-[#2f2c27] leading-relaxed">{project.description}</p>
              <div className="flex flex-wrap gap-2">
                {(project.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="font-mono-tech text-xs bg-[#efe6d4] border border-[#171614] px-3 py-1 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function ModalImage({ src, alt, className = "w-full h-full object-contain" }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className="flex flex-col items-center justify-center text-[#9b9488] p-6 text-center">
        <ImageOff className="w-8 h-8 mb-2 opacity-60" />
        <span className="font-mono-tech text-[11px]">
          Drop this image in Admin Panel to upload to cloud storage
        </span>
      </div>
    );
  }
  return <img src={src} alt={alt} onError={() => setFailed(true)} className={className} />;
}