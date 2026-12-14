import { useState } from 'react'
import { Play, X, Volume2 } from 'lucide-react'
import { useSiteData } from '../context/SiteDataContext'
import { toYouTubeEmbedUrl } from '../utils/subdomain'

/**
 * Kweku Smoke Section 2 Reference:
 * Asymmetric 2-column grid (1fr 1.6fr) with editorial kicker, sans + italic-serif title,
 * metadata, ghost pill CTA on left, and 16:9 video facade with circular accent play button on right.
 */
export default function LatestRelease() {
  const { data: artistData } = useSiteData()
  const [isPlaying, setIsPlaying] = useState(false)
  const { latestRelease } = artistData
  const embedUrl = toYouTubeEmbedUrl(latestRelease.youtubeEmbedUrl)

  return (
    <section id="latest" className="band bg-black border-t border-white/[0.08]">
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-10 lg:gap-12 items-center">
          {/* Left Editorial Info Column */}
          <div>
            <span className="kicker">{latestRelease.kicker}</span>
            <h2 className="text-[clamp(36px,5vw,60px)] leading-[1.04] tracking-[-0.028em] font-normal text-white">
              {latestRelease.titleFirst}{' '}
              <em className="font-serif-italic text-[#00D4FF]">
                {latestRelease.titleAccent}
              </em>
            </h2>
            <p className="mt-4 text-[15px] text-white/62">{latestRelease.meta}</p>
            <p className="mt-3 text-[16px] leading-[1.6] text-white/70 max-w-md">
              {latestRelease.description}
            </p>
            <div className="mt-8">
              <a href={latestRelease.ctaHref} className="btn-pill btn-pill-ghost">
                {latestRelease.ctaLabel}
              </a>
            </div>
          </div>

          {/* Right 16:9 Facade Video Player */}
          <div className="relative aspect-video rounded-[12px] overflow-hidden bg-[#0c0c0c] border border-white/[0.1] group shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
            {!isPlaying ? (
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                aria-label={`Play ${latestRelease.titleFirst} ${latestRelease.titleAccent} music video`}
                className="relative w-full h-full block cursor-pointer text-left"
              >
                <img
                  src={latestRelease.thumbnail}
                  alt={`${latestRelease.titleFirst} ${latestRelease.titleAccent} music video thumbnail`}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent transition-opacity duration-300 group-hover:opacity-80" />

                {/* Signature Circular Accent Play Button (76px × 76px, scales 1.08 on hover) */}
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[76px] h-[76px] rounded-full bg-[#00D4FF] text-[#050C1B] flex items-center justify-center shadow-[0_0_40px_rgba(0,212,255,0.45)] transition-transform duration-300 group-hover:scale-[1.09]">
                  <Play className="w-7 h-7 fill-current ml-1" />
                </span>

                <span className="absolute bottom-4 left-5 text-[12px] uppercase tracking-[0.18em] text-white/80">
                  Watch Official Visual
                </span>
              </button>
            ) : embedUrl ? (
              <div className="relative w-full h-full">
                <iframe
                  src={embedUrl}
                  title={`${latestRelease.titleFirst} ${latestRelease.titleAccent}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
                <button
                  type="button"
                  onClick={() => setIsPlaying(false)}
                  aria-label="Close video player"
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/80 text-white border border-white/20 flex items-center justify-center hover:bg-[#00D4FF] hover:text-[#050C1B] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              /* Interactive Demo Visual Preview (until user pastes their real YouTube embed URL) */
              <div className="relative w-full h-full bg-black flex flex-col items-center justify-center overflow-hidden">
                <img
                  src={latestRelease.thumbnail}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover opacity-45 animate-hero-drift"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at center, rgba(0,212,255,0.22) 0%, rgba(0,0,0,0.82) 72%)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setIsPlaying(false)}
                  aria-label="Close preview"
                  className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/75 border border-white/20 text-white flex items-center justify-center hover:bg-[#00D4FF] hover:text-[#050C1B] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="relative z-10 text-center px-6 max-w-md">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00D4FF]/15 border border-[#00D4FF]/40 text-[#00D4FF] text-[11px] uppercase tracking-[0.18em] mb-4">
                    <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                    Demo Video Preview
                  </div>
                  <p className="font-serif-italic text-3xl sm:text-4xl text-white">
                    {latestRelease.titleFirst} {latestRelease.titleAccent}
                  </p>
                  <p className="mt-2.5 text-[14px] text-white/65 leading-relaxed">
                    Paste your YouTube link in the Admin Portal under{' '}
                    <span className="text-[#00D4FF]">Music & Videos</span> to
                    stream the full official music video right here.
                  </p>
                </div>

                {/* Animated Demo Playback Progress Bar */}
                <div className="absolute bottom-0 inset-x-0 h-1 bg-white/15">
                  <div className="h-full w-1/3 bg-[#00D4FF] animate-pulse" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
