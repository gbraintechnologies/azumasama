import { useEffect, useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useSiteData } from '../context/SiteDataContext'

/**
 * Kweku Smoke Section 6 Reference:
 * 4-column portrait photo strip (aspect-ratio 4/5, 10px radius, 12px gap, 2-col mobile)
 * mixing color concert photography & crisp monochrome backstage shots + interactive lightbox.
 */
export default function GallerySection() {
  const { data: artistData } = useSiteData()
  const [lightboxIdx, setLightboxIdx] = useState(null)
  const photos = artistData.gallery || []

  useEffect(() => {
    if (lightboxIdx === null) return
    const handleKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null)
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev + 1) % photos.length)
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) => (prev - 1 + photos.length) % photos.length)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [lightboxIdx, photos.length])

  return (
    <section id="gallery" className="band bg-black">
      <div className="wrap">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <span className="kicker">GALLERY</span>
            <h2 className="text-[clamp(34px,5vw,60px)] leading-[1.04] tracking-[-0.025em] font-normal text-white">
              Behind the{' '}
              <em className="font-serif-italic text-[#00D4FF]">lens</em>
            </h2>
          </div>
          <p className="text-[14px] text-white/55">
            Click any frame to open fullscreen archive view.
          </p>
        </div>

        {/* 4-Column 4:5 Portrait Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {photos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group relative aspect-[4/5] rounded-[10px] overflow-hidden bg-[#141414] border border-white/[0.08] text-left cursor-pointer"
            >
              <img
                src={photo.src}
                alt={photo.caption}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-3.5 left-3.5 right-3.5 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <p className="text-[14px] font-medium text-white leading-snug">
                  {photo.caption}
                </p>
                <p className="text-[12px] text-[#00D4FF]">{photo.location}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-7">
          <button
            type="button"
            onClick={() => setLightboxIdx(0)}
            className="btn-pill btn-pill-ghost"
          >
            View all photos
          </button>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photo lightbox"
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null)
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center hover:bg-[#00D4FF] hover:text-[#050C1B] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)
            }
            aria-label="Previous photo"
            className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center hover:bg-[#00D4FF] hover:text-[#050C1B] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <figure className="max-w-xl w-full flex flex-col items-center">
            <img
              src={photos[lightboxIdx].src}
              alt={photos[lightboxIdx].caption}
              className="max-h-[75vh] w-auto rounded-[12px] object-contain border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
            />
            <figcaption className="mt-4 text-center">
              <p className="text-[16px] text-white">{photos[lightboxIdx].caption}</p>
              <p className="text-[13px] text-[#00D4FF] mt-0.5">
                {photos[lightboxIdx].location} · {lightboxIdx + 1} / {photos.length}
              </p>
            </figcaption>
          </figure>

          <button
            type="button"
            onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
            aria-label="Next photo"
            className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center hover:bg-[#00D4FF] hover:text-[#050C1B] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </section>
  )
}
