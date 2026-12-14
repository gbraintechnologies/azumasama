import { Link } from 'react-router-dom'
import { useSiteData } from '../context/SiteDataContext'

/**
 * Kweku Smoke Section 5 Reference (Revival Concert Band):
 * Elevated dark ink (#0c0c0c) surface with upper-right atmospheric accent radial glow,
 * asymmetric 1.3fr 1fr grid with 16:10 concert stage photo + editorial spotlight copy & solid CTA.
 */
export default function SpotlightSection() {
  const { data: artistData } = useSiteData()
  const { spotlight } = artistData

  return (
    <section
      id="spotlight"
      className="band relative overflow-hidden bg-[#0c0c0c] border-y border-white/[0.08]"
      style={{
        backgroundImage:
          'radial-gradient(80% 120% at 100% 0%, rgba(0, 212, 255, 0.22), transparent 60%)',
      }}
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-10 lg:gap-12 items-center">
          {/* Wide 16:10 Concert Image */}
          <div className="rounded-[14px] overflow-hidden border border-white/[0.1] bg-black shadow-[0_24px_70px_rgba(0,0,0,0.6)]">
            <img
              src={spotlight.image}
              alt={`${spotlight.titleAccent} ${spotlight.titleRest}`}
              className="w-full aspect-[16/10] object-cover"
            />
          </div>

          {/* Right Editorial Spotlight Copy */}
          <div>
            <span className="kicker">{spotlight.kicker}</span>
            <h2 className="text-[clamp(34px,5vw,58px)] leading-[1.04] tracking-[-0.025em] font-normal text-white">
              <em className="font-serif-italic text-[#00D4FF]">
                {spotlight.titleAccent}
              </em>{' '}
              {spotlight.titleRest}
            </h2>
            <p className="mt-5 text-[17px] leading-[1.65] text-white/65">
              {spotlight.description}
            </p>
            <div className="mt-8">
              <Link to={spotlight.ctaHref} className="btn-pill btn-pill-solid">
                {spotlight.ctaLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
