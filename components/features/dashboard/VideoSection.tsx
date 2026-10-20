"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { PlayCircle, ChevronLeft, ChevronRight, X } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";
import { useDraggableScroll } from "@/hooks/use-draggable-scroll";

const VIDEOS = [
  { id: "vDqOoI-4Z6M", title: "Kupas Tuntas Silogisme TIU",       subject: "Penalaran Umum", duration: "12:45", views: "1.2M" },
  { id: "vDqOoI-4Z6M", title: "Trik Cepat Aljabar UTBK",           subject: "P. Kuantitatif", duration: "15:20", views: "850K" },
  { id: "vDqOoI-4Z6M", title: "Analisis Jurnal Scientific SNBT",   subject: "Lit. B. Inggris", duration: "10:15", views: "2.1M" },
];

type Video = typeof VIDEOS[0];

export default function VideoSection() {
  const { t, lang } = useLanguage();
  const reduceMotion = useReducedMotion();
  const { containerRef: sliderRef, didDrag, canScrollLeft, canScrollRight,
          onMouseDown, onMouseMove, onMouseUp } = useDraggableScroll();
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!activeVideo) return;
    closeButtonRef.current?.focus();

    const handleDialogKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setActiveVideo(null);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], iframe, [tabindex]:not([tabindex="-1"])',
      ));
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleDialogKeyDown);
    return () => {
      document.removeEventListener("keydown", handleDialogKeyDown);
      returnFocusRef.current?.focus();
      returnFocusRef.current = null;
    };
  }, [activeVideo]);

  const handleCardClick = (video: Video) => {
    if (!didDrag.current) setActiveVideo(video);
  };

  return (
    <>
      <section className="space-y-4 relative group">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#15803D] uppercase">{t('dashboard.watchAndLearn')}</p>
          <h3 className="text-xl font-bold text-[#14251A] mt-0.5">{t('dashboard.recommendedForYou')}</h3>
        </div>

        {/* Scroll edge indicators */}
        <AnimatePresence>
          {canScrollLeft && (
            <motion.div
              key="video-left-indicator"
              initial={reduceMotion ? false : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="absolute left-0 bottom-[100px] z-20 pointer-events-none"
            >
              <div className="bg-white/40 backdrop-blur-md p-3 rounded-r-2xl border-y border-r border-white/20 shadow-xl shadow-green-100/20">
                <ChevronLeft className="w-6 h-6 text-[#22C55E] opacity-60 flex-shrink-0" />
              </div>
            </motion.div>
          )}
          {canScrollRight && (
            <motion.div
              key="video-right-indicator"
              initial={reduceMotion ? false : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="absolute right-0 bottom-[100px] z-20 pointer-events-none"
            >
              <div className="bg-white/40 backdrop-blur-md p-3 rounded-l-2xl border-y border-l border-white/20 shadow-xl shadow-green-100/20">
                <ChevronRight className="w-6 h-6 text-[#22C55E] opacity-60 flex-shrink-0" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Draggable horizontal scroll — no scrollbar */}
        <div
          ref={sliderRef}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          className="flex gap-5 overflow-x-auto cursor-grab active:cursor-grabbing select-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {VIDEOS.map((video, i) => (
            <button
              type="button"
              aria-label={`${t('dashboard.watchAndLearn')}: ${video.title}`}
              key={i}
              onClick={(event) => {
                returnFocusRef.current = event.currentTarget;
                handleCardClick(video);
              }}
              className="min-w-[300px] sm:min-w-[340px] bg-white rounded-2xl border border-[#DDE6DF] overflow-hidden group hover:shadow-raised hover:border-[#16A34A]/50 transition-all flex-shrink-0 cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
            >
              <div className="relative h-52 bg-slate-100 overflow-hidden">
                <Image
                  src={`https://img.youtube.com/vi/${video.id}/mqdefault.jpg`}
                  alt={video.title}
                  fill
                  draggable={false}
                  className={`object-cover ${reduceMotion ? "" : "group-hover:scale-105 transition-transform duration-500"}`}
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 bg-white/90 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <PlayCircle className="w-8 h-8 text-[#15803D]" strokeWidth={1.8} aria-hidden="true" />
                  </div>
                </div>
                <div className="absolute bottom-3 right-3 bg-black/80 text-white text-[10px] font-bold px-2 py-1 rounded-md">
                  {video.duration}
                </div>
                <div className="absolute top-3 left-3 bg-[#22C55E] text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                  {video.subject}
                </div>
              </div>
              <div className="p-5">
                <h4 className="font-bold text-slate-900 group-hover:text-[#22C55E] transition-colors mb-1">
                  {video.title}
                </h4>
                <p className="text-xs text-slate-400 font-medium">{video.views} views · 2 days ago</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* YouTube Popup Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            role="presentation"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            onClick={() => setActiveVideo(null)}
            className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={activeVideo.title}
              ref={dialogRef}
              initial={reduceMotion ? false : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduceMotion ? undefined : { scale: 0.9, opacity: 0 }}
              transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0f0f0f] rounded-3xl overflow-hidden w-full max-w-3xl shadow-2xl"
            >
              <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${activeVideo.id}?autoplay=1`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="flex items-center justify-between px-6 py-4 gap-4">
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-base truncate">{activeVideo.title}</h4>
                  <p className="text-slate-400 text-xs mt-0.5">{activeVideo.views} views · {activeVideo.duration}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <a
                    href={`https://www.youtube.com/watch?v=${activeVideo.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-full transition-colors"
                  >
                    <PlayCircle className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                    Buka di YouTube
                  </a>
                  <button
                    ref={closeButtonRef}
                    onClick={() => setActiveVideo(null)}
                    aria-label={lang === "id" ? "Tutup video" : "Close video"}
                    className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <X className="w-4 h-4 text-white" strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
