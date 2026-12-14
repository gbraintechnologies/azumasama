import { Link } from 'react-router-dom'
import { useSiteData } from '../context/SiteDataContext'

/**
 * Kweku Smoke Homepage Section 7 Reference:
 * Generously padded centered statement CTA with signature 120×120 circular "Book" button
 * that navigates directly to the dedicated `/bookings` page.
 */
export default function BookingCta() {
  const { data: artistData } = useSiteData()
  const { booking } = artistData

  return (
    <section
      aria-label="Booking call to action"
      className="bg-black border-t border-white/[0.08] py-[clamp(68px,10vw,130px)] text-center px-5"
    >
      <div className="max-w-[920px] mx-auto">
        <h2 className="text-[clamp(36px,6vw,74px)] leading-[1.03] tracking-[-0.03em] font-normal text-white">
          {booking.statementPrefix}{' '}
          <em className="font-serif-italic text-[#00D4FF]">
            {booking.statementAccent}
          </em>
          .
        </h2>
        <div className="mt-10 flex justify-center">
          <Link
            to="/bookings"
            className="w-[120px] h-[120px] rounded-full bg-white text-[#050C1B] text-[17px] font-medium flex items-center justify-center transition-all duration-200 hover:bg-[#00D4FF] hover:text-[#050C1B] hover:scale-105 shadow-[0_0_50px_rgba(0,212,255,0.18)]"
          >
            Book
          </Link>
        </div>
      </div>
    </section>
  )
}
