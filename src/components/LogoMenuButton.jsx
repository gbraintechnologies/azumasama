import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { artistData } from '../data/artistData'

// Cyan/white particles that disperse outward when the Azumasama logo dissolves
const DISSOLVE_PARTICLES = [
  { px: '-58px', py: '-64px', size: 6, delay: '0ms' },
  { px: '62px', py: '-58px', size: 5, delay: '25ms' },
  { px: '-82px', py: '-18px', size: 4, delay: '40ms' },
  { px: '84px', py: '-22px', size: 5, delay: '20ms' },
  { px: '-34px', py: '-88px', size: 4, delay: '50ms' },
  { px: '30px', py: '-92px', size: 6, delay: '15ms' },
  { px: '-68px', py: '26px', size: 4, delay: '35ms' },
  { px: '70px', py: '24px', size: 4, delay: '30ms' },
  { px: '0px', py: '-102px', size: 5, delay: '10ms' },
  { px: '-44px', py: '-42px', size: 7, delay: '45ms' },
  { px: '46px', py: '-46px', size: 7, delay: '55ms' },
  { px: '-94px', py: '4px', size: 3, delay: '60ms' },
  { px: '96px', py: '6px', size: 3, delay: '50ms' },
]

/**
 * Choreographed Azumasama Logo Menu:
 * 1. Click emblem -> Logo dissolves (blur + luminous bloom + cyan particle burst).
 * 2. Two symmetrical glowing cyan lines launch from bottom-center outward to the corners,
 *    sweep up the left & right edges, and lock across the top edge as the backdrop rises.
 * 3. Menu header, nav pills, and socials animate in alternating from LEFT and RIGHT
 *    to assemble cleanly inside the glowing perimeter frame.
 */
export default function LogoMenuButton({ isOpen, onToggle, onClose }) {
  const navigate = useNavigate()
  const location = useLocation()

  // phase: 'closed' | 'opening' | 'open' | 'closing'
  const [phase, setPhase] = useState('closed')
  const [hasInteracted, setHasInteracted] = useState(false)
  const [burstKey, setBurstKey] = useState(0)
  const timersRef = useRef([])

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
  }

  useEffect(() => {
    clearTimers()

    if (isOpen) {
      setHasInteracted(true)
      setBurstKey((k) => k + 1)
      setPhase('opening')

      // Trigger SVG line draw + curtain rise on next frame so transitions fire reliably
      const frameTimer = setTimeout(() => {
        setPhase('open')
      }, 30)
      timersRef.current.push(frameTimer)
    } else if (phase !== 'closed') {
      setPhase('closing')
      const closeTimer = setTimeout(() => {
        setPhase('closed')
      }, 860)
      timersRef.current.push(closeTimer)
    }

    return clearTimers
  }, [isOpen])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    document.body.style.overflow = phase !== 'closed' ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [phase])

  const handleLinkClick = (to) => {
    onClose()
    if (to === '/') {
      if (location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        navigate('/')
      }
      return
    }
    if (to.startsWith('/#')) {
      const hash = to.slice(1)
      if (location.pathname === '/') {
        const target = document.querySelector(hash)
        if (target) target.scrollIntoView({ behavior: 'smooth' })
      } else {
        navigate(to)
      }
      return
    }
    navigate(to)
  }

  const isOverlayMounted = phase !== 'closed'
  const isDrawn = phase === 'open'
  const isClosing = phase === 'closing'

  const leftSocials = artistData.socials.slice(0, 2)
  const rightSocials = artistData.socials.slice(2, 4)

  return (
    <>
      {/* Fullscreen Animated Menu Portal */}
      {isOverlayMounted && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation menu"
          className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          {/* Rising Dark Frosted Backdrop Curtain (rises from bottom edge with the lines) */}
          <div
            aria-hidden="true"
            onClick={onClose}
            className={`menu-curtain absolute inset-0 bg-black/88 backdrop-blur-xl ${
              isDrawn ? 'is-open opacity-100' : isClosing ? 'is-closing opacity-90' : 'opacity-0'
            }`}
          >
            {/* Atmospheric Electric Cyan Ambient Glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 50% 88%, rgba(0, 212, 255, 0.2) 0%, rgba(10, 77, 170, 0.08) 38%, transparent 66%)',
              }}
            />
          </div>

          {/* Glowing Perimeter Lines: 6 GPU-accelerated segments sweeping from bottom-center -> corners -> up sides -> meeting flush at top-center */}
          <div
            aria-hidden="true"
            className={`edge-frame pointer-events-none fixed inset-[10px] sm:inset-[16px] z-10 ${
              isDrawn ? 'is-drawn' : isClosing ? 'is-retracting' : ''
            }`}
          >
            <span className="edge-line edge-bottom-left" />
            <span className="edge-line edge-bottom-right" />
            <span className="edge-line edge-side-left" />
            <span className="edge-line edge-side-right" />
            <span className="edge-line edge-top-left" />
            <span className="edge-line edge-top-right" />
          </div>

          {/* Subtle Corner Accent Ticks that appear once the edge lines lock in */}
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-[10px] sm:inset-[16px] z-10 transition-opacity duration-500 ${
              isDrawn ? 'opacity-100 delay-700' : 'opacity-0'
            }`}
          >
            <span className="absolute -top-[3px] -left-[3px] w-2 h-2 bg-[#00D4FF] rounded-full shadow-[0_0_12px_#00D4FF]" />
            <span className="absolute -top-[3px] -right-[3px] w-2 h-2 bg-[#00D4FF] rounded-full shadow-[0_0_12px_#00D4FF]" />
            <span className="absolute -bottom-[3px] -left-[3px] w-2 h-2 bg-[#00D4FF] rounded-full shadow-[0_0_12px_#00D4FF]" />
            <span className="absolute -bottom-[3px] -right-[3px] w-2 h-2 bg-[#00D4FF] rounded-full shadow-[0_0_12px_#00D4FF]" />
          </div>

          {/* Top-Center Brand Lockup: AZUMA glides from LEFT, SAMA glides from RIGHT */}
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className="absolute top-[30px] sm:top-[40px] left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 cursor-pointer"
          >
            <span
              style={{ animationDelay: isClosing ? '0ms' : '620ms' }}
              className={`font-display font-extrabold uppercase tracking-[0.24em] text-[15px] sm:text-[17px] text-white ${
                isClosing ? 'menu-exit-left' : 'menu-from-left'
              }`}
            >
              {artistData.brandParts.first}
            </span>
            <span
              style={{ animationDelay: isClosing ? '0ms' : '620ms' }}
              className={`font-display font-extrabold uppercase tracking-[0.24em] text-[15px] sm:text-[17px] text-[#00D4FF] ${
                isClosing ? 'menu-exit-right' : 'menu-from-right'
              }`}
            >
              {artistData.brandParts.second}
            </span>
          </button>

          {/* Menu Pill Buttons — Alternating from LEFT (even) and RIGHT (odd) to form the menu */}
          <nav
            aria-label="Overlay menu"
            className="relative z-20 flex flex-col items-center gap-[13px] sm:gap-[16px] -mt-12 px-6"
          >
            {artistData.menuLinks.map((item, idx) => {
              const fromLeft = idx % 2 === 0
              const isCurrentRoute =
                item.to === location.pathname && !item.to.includes('#')
              const animClass = isClosing
                ? fromLeft
                  ? 'menu-exit-left'
                  : 'menu-exit-right'
                : fromLeft
                ? 'menu-from-left'
                : 'menu-from-right'

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLinkClick(item.to)}
                  style={{
                    animationDelay: isClosing
                      ? `${(artistData.menuLinks.length - 1 - idx) * 35}ms`
                      : `${680 + idx * 95}ms`,
                  }}
                  className={`${animClass} ts-glass-pill min-w-[224px] sm:min-w-[260px] h-[44px] px-7 flex items-center justify-center text-[13px] font-medium cursor-pointer`}
                >
                  <span
                    className={
                      isCurrentRoute ? 'text-[#00D4FF]' : 'text-white'
                    }
                  >
                    {item.label}
                  </span>
                </button>
              )
            })}
          </nav>

          {/* Bottom Socials — Left half enters from LEFT, Right half enters from RIGHT */}
          <div className="absolute bottom-[148px] sm:bottom-[160px] z-20 flex items-center gap-7 text-[11px] uppercase tracking-[0.2em] text-white/55">
            <div
              style={{ animationDelay: isClosing ? '0ms' : '1280ms' }}
              className={`flex items-center gap-6 ${
                isClosing ? 'menu-exit-left' : 'menu-from-left'
              }`}
            >
              {leftSocials.map((s) => (
                <a
                  key={s.platform}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#00D4FF] transition-colors"
                >
                  {s.platform}
                </a>
              ))}
            </div>

            <span
              aria-hidden="true"
              className={`w-1 h-1 rounded-full bg-[#00D4FF]/60 transition-opacity duration-500 ${
                isDrawn ? 'opacity-100 delay-1000' : 'opacity-0'
              }`}
            />

            <div
              style={{ animationDelay: isClosing ? '0ms' : '1280ms' }}
              className={`flex items-center gap-6 ${
                isClosing ? 'menu-exit-right' : 'menu-from-right'
              }`}
            >
              {rightSocials.map((s) => (
                <a
                  key={s.platform}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#00D4FF] transition-colors"
                >
                  {s.platform}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Enlarged Fixed Bottom-Center Circular Logo Button */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close navigation menu' : 'Open Azumasama navigation menu'}
        className={`fixed bottom-[18px] sm:bottom-[26px] left-1/2 -translate-x-1/2 z-50 w-[96px] h-[96px] sm:w-[108px] sm:h-[108px] rounded-full ts-logo-btn flex items-center justify-center cursor-pointer group ${
          isOpen ? 'is-active' : ''
        }`}
      >
        {/* Cyan Particle Burst when Logo Dissolves */}
        {isOpen && (
          <span
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            {DISSOLVE_PARTICLES.map((p, i) => (
              <span
                key={i}
                style={{
                  '--px': p.px,
                  '--py': p.py,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  animationDelay: p.delay,
                }}
                className="dissolve-spark absolute top-1/2 left-1/2 rounded-full bg-[#00D4FF] shadow-[0_0_10px_#00D4FF]"
              />
            ))}
          </span>
        )}

        {/* Uploaded Azumasama Character Logo — dissolves smoothly on click & re-materializes on close */}
        <img
          src={artistData.logo}
          alt="Azumasama Logo"
          style={
            !isOpen && hasInteracted ? { animationDelay: '420ms' } : undefined
          }
          className={`ts-logo-img h-[72px] sm:h-[82px] w-auto object-contain select-none drop-shadow-[0_4px_14px_rgba(0,212,255,0.4)] ${
            isOpen
              ? 'animate-logo-dissolve pointer-events-none'
              : hasInteracted
              ? 'opacity-0 animate-logo-materialize'
              : 'transition-transform duration-[222ms] ease-[cubic-bezier(0.4,0,0.2,1)]'
          }`}
        />

        {/* Crisp Dotted/Geometric X Close Icon (fades in as logo finishes dissolving) */}
        <span
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${
            isOpen
              ? 'scale-100 opacity-100 rotate-0 delay-300'
              : 'scale-50 opacity-0 -rotate-45 delay-0'
          }`}
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            className="text-white group-hover:text-[#00D4FF] transition-colors"
          >
            <line
              x1="5"
              y1="5"
              x2="19"
              y2="19"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray="2 3.2"
            />
            <line
              x1="19"
              y1="5"
              x2="5"
              y2="19"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray="2 3.2"
            />
          </svg>
        </span>

        {/* Subtle Hover Label (only shown when menu is completely closed) */}
        {phase === 'closed' && (
          <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-black/80 border border-white/15 text-[10px] uppercase tracking-[0.2em] text-white/85 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 whitespace-nowrap">
            Menu
          </span>
        )}
      </button>
    </>
  )
}
