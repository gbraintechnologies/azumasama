import { useEffect, useState } from 'react'
import { useSiteData } from '../context/SiteDataContext'

/**
 * Roddy Ricch Reference:
 * Pure full-bleed 100svh looping background video hero (no center clutter).
 * Header navigation is handled exclusively by the top-left MUSIC & top-right SHOP pills
 * (TopCornerNav) and the bottom-center Azumasama Logo Menu Button (LogoMenuButton).
 */
export default function HeroVideoHeader({ onOpenMenu }) {
  const { data: artistData } = useSiteData()
  const [videoLoaded, setVideoLoaded] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)

  const { hero } = artistData

  useEffect(() => {
    setVideoLoaded(false)
    setVideoFailed(false)
  }, [hero.videoSrc])

  return (
    <section
      id="top"
      className="relative w-full min-h-[100svh] h-[100svh] overflow-hidden bg-black"
    >
      {/* Atmospheric Kinetic Backdrop (renders immediately & gracefully until public/hero-video.mp4 is added) */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          videoLoaded && !videoFailed ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden="true"
      >
        <img
          src={hero.posterImage}
          alt=""
          className="w-full h-full object-cover animate-hero-drift brightness-[0.82] contrast-[1.08]"
        />
        {/* Sweeping Volumetric Stage Beams */}
        <div
          className="absolute -top-1/3 left-1/4 w-[65vw] h-[140%] pointer-events-none animate-beam-sweep"
          style={{
            background:
              'radial-gradient(ellipse at 50% 20%, rgba(0, 212, 255, 0.28) 0%, rgba(10, 77, 170, 0.14) 42%, transparent 72%)',
            filter: 'blur(32px)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 85%, rgba(0, 212, 255, 0.14) 0%, transparent 55%)',
          }}
        />
      </div>

      {/* Full-Bleed Edge-to-Edge Looping HTML5 Background Video */}
      {!videoFailed && hero.videoSrc && (
        <video
          key={hero.videoSrc}
          id="header-video"
          autoPlay
          loop
          muted
          playsInline
          poster={hero.posterImage}
          onCanPlay={() => setVideoLoaded(true)}
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            videoLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source src={hero.videoSrc} type="video/mp4" />
        </video>
      )}

      {/* Subtle Top & Bottom Edge Gradients so corner pills & bottom logo button stay crisp */}
      <div
        className="absolute inset-x-0 top-0 h-36 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.18) 55%, transparent 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-56 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)',
        }}
      />
      <div className="absolute inset-0 grain-overlay opacity-40 pointer-events-none z-10" />

      {/* Minimal Bottom Corner Labels flanking the enlarged Logo Menu Button */}
      <div className="hidden sm:flex items-center justify-between absolute bottom-[40px] inset-x-[32px] z-20 pointer-events-none">
        <span className="text-[11px] uppercase tracking-[0.22em] text-white/55">
          {artistData.tagline}
        </span>
        <button
          type="button"
          onClick={onOpenMenu}
          className="pointer-events-auto text-[11px] uppercase tracking-[0.22em] text-white/55 hover:text-[#00D4FF] transition-colors cursor-pointer"
        >
          Tap emblem for menu ↓
        </button>
      </div>
    </section>
  )
}
