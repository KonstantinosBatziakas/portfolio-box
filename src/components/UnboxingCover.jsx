import { useState } from 'react';
import { motion } from 'framer-motion';
import { PackageOpen, Sparkles, ArrowUpRight } from 'lucide-react';

export default function UnboxingCover({ profile, projectCount, onOpen }) {
  const [peeling, setPeeling] = useState(false);

  const handleOpen = () => {
    setPeeling(true);
    setTimeout(() => {
      onOpen();
    }, 550);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: -1 }}
        animate={
          peeling
            ? { scale: 1.04, opacity: 0, y: -30 }
            : { opacity: 1, y: 0, rotate: 0 }
        }
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-2xl kraft-texture border-2 border-[#171614] box-shadow-hard rounded-2xl overflow-hidden"
      >
        {/* Packing Tape Strip across Top */}
        <motion.div
          animate={peeling ? { x: '110%', rotate: 6 } : { x: 0, rotate: 0 }}
          transition={{ duration: 0.45 }}
          className="h-10 bg-[#f3e7cf]/85 border-b-2 border-dashed border-[#171614] flex items-center justify-between px-4 font-mono-tech text-[11px] tracking-widest uppercase"
        >
          <span>FRAGILE // CREATIVE GOODS INSIDE</span>
          <span>SEALED BY 334</span>
        </motion.div>

        <div className="p-6 sm:p-10 space-y-6">
          {/* Top Warning Stamps */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 border-2 border-[#ff4d2d] text-[#ff4d2d] bg-[#fff8f0] px-3 py-1 rounded font-mono-tech text-xs font-bold tracking-wider uppercase -rotate-2">
              HANDLE WITH CARE
            </div>
            <div className="font-mono-tech text-xs bg-[#171614] text-[#eae4d7] px-3 py-1 rounded-full">
              BOX NO. 0334 // {projectCount} COLLECTIONS
            </div>
          </div>

          {/* Main Parcel Title */}
          <div className="bg-[#fffaf0] border-2 border-[#171614] rounded-xl p-6 box-shadow-hard-sm">
            <p className="font-mono-tech text-xs uppercase tracking-widest text-[#6b655c] mb-2">
              {profile.studioName} — {profile.tagline}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-none mb-4">
              {profile.creatorName}&rsquo;s
              <br />
              Portfolio Box.
            </h1>
            <p className="text-sm sm:text-base text-[#3f3b35] leading-relaxed">
              {profile.bio}
            </p>
          </div>

          {/* Shipping Label Metadata */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono-tech text-xs">
            <div className="bg-[#f7efe0] border border-[#171614] rounded-lg p-3">
              <div className="text-[#787065] text-[10px]">SHIP FROM</div>
              <div className="font-bold mt-0.5">{profile.location}</div>
            </div>
            <div className="bg-[#f7efe0] border border-[#171614] rounded-lg p-3">
              <div className="text-[#787065] text-[10px]">CREATIVE ALIAS</div>
              <div className="font-bold mt-0.5">{profile.alias}</div>
            </div>
            <div className="col-span-2 sm:col-span-1 bg-[#f7efe0] border border-[#171614] rounded-lg p-3">
              <div className="text-[#787065] text-[10px]">CONTENTS</div>
              <div className="font-bold mt-0.5">3D, UI/UX, Art, Photo</div>
            </div>
          </div>

          {/* Press to Open CTA */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              onClick={handleOpen}
              className="w-full sm:w-auto flex-1 group cursor-pointer bg-[#ff4d2d] hover:bg-[#e63c1e] text-white border-2 border-[#171614] box-shadow-hard-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all rounded-xl py-4 px-6 flex items-center justify-center gap-3 font-display text-lg font-bold tracking-wide"
            >
              <PackageOpen className="w-6 h-6 group-hover:rotate-6 transition-transform" />
              PRESS TO OPEN BOX
              <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          </div>

          {/* Faux Barcode Footer */}
          <div className="flex items-center justify-between pt-2 border-t border-[#171614]/20 font-mono-tech text-[10px] text-[#4c463d]">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> REACTIVE PORTFOLIO SYSTEM
            </span>
            <span className="tracking-[0.25em]">|||| || ||| |||| ||| 334</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}