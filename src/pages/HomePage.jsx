import HeroVideoHeader from '../components/HeroVideoHeader'
import LatestRelease from '../components/LatestRelease'
import TrackMarquee from '../components/TrackMarquee'
import MusicSection from '../components/MusicSection'
import ShowsSection from '../components/ShowsSection'
import SpotlightSection from '../components/SpotlightSection'
import GallerySection from '../components/GallerySection'
import BookingCta from '../components/BookingCta'

export default function HomePage({ onOpenMenu }) {
  return (
    <>
      <HeroVideoHeader onOpenMenu={onOpenMenu} />
      <main>
        <LatestRelease />
        <TrackMarquee />
        <MusicSection />
        <ShowsSection />
        <SpotlightSection />
        <GallerySection />
        <BookingCta />
      </main>
    </>
  )
}
