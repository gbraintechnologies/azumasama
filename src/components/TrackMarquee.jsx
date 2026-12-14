import { useSiteData } from '../context/SiteDataContext'

/**
 * Kweku Smoke Section 3 Reference:
 * Full-width seamless horizontal ticker in large italic serif, alternating pure white
 * and signature brand accent (#00D4FF) on every second song title.
 */
export default function TrackMarquee() {
  const { data: artistData } = useSiteData()
  const tracks = artistData.marqueeTracks || []
  if (!tracks.length) return null
  const repeated = [...tracks, ...tracks]

  return (
    <section
      aria-label="Featured track titles"
      className="py-5 sm:py-7 bg-black border-y border-white/[0.1] overflow-hidden select-none"
    >
      <div className="animate-marquee items-center gap-12 pr-12">
        {repeated.map((title, idx) => {
          const isAccent = idx % 2 === 1
          return (
            <span
              key={`${title}-${idx}`}
              className="inline-flex items-center gap-12 whitespace-nowrap"
            >
              <span
                className={`font-serif-italic text-[clamp(30px,4.2vw,54px)] leading-none tracking-[-0.01em] ${
                  isAccent ? 'text-[#00D4FF]' : 'text-white'
                }`}
              >
                {title}
              </span>
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-white/25 inline-block"
              />
            </span>
          )
        })}
      </div>
    </section>
  )
}
