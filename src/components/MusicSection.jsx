import { useEffect, useRef, useState } from 'react'
import { Play, Pause, ArrowUpRight, Disc3 } from 'lucide-react'
import { useSiteData } from '../context/SiteDataContext'

/**
 * Kweku Smoke `/music` Reference:
 * 1. Infinite horizontal Album/Single Cover Deck (pauses on hover, lifts on hover)
 * 2. Clean 2-column horizontal-ruled Streaming Platform Directory
 * 3. Interactive Split Tracklist + Live Audio Preview Deck
 */
export default function MusicSection() {
  const { data: artistData } = useSiteData()
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const audioCtxRef = useRef(null)
  const timerRef = useRef(null)
  const audioElRef = useRef(null)

  const tracks = artistData.featuredTracks || []
  const safeIndex = activeIndex < tracks.length ? activeIndex : 0
  const activeTrack = tracks[safeIndex] || {
    number: '01',
    title: 'Untitled',
    feat: '',
    duration: '3:00',
    bpm: '',
    album: '',
    cover: '/images/album-1.jpg',
    audioSrc: '',
  }
  const deckItems = [...(artistData.releases || []), ...(artistData.releases || [])]

  const stopAudio = () => {
    if (audioElRef.current) {
      audioElRef.current.pause()
      audioElRef.current.currentTime = 0
      audioElRef.current = null
    }
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {})
      audioCtxRef.current = null
    }
  }

  const startAmbientPreview = (seedIndex) => {
    stopAudio()
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (!AudioContextClass) return
      const ctx = new AudioContextClass()
      audioCtxRef.current = ctx

      const chords = [
        [130.81, 196.0, 246.94, 311.13], // Cm9
        [116.54, 174.61, 220.0, 293.66], // Bbmaj7
        [146.83, 220.0, 261.63, 329.63], // Dm7
        [110.0, 164.81, 196.0, 261.63],  // Am7
        [123.47, 185.0, 220.0, 293.66],  // Bm7
      ]

      const playPulse = (step) => {
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') return
        const now = ctx.currentTime
        const chord = chords[(seedIndex + step) % chords.length]
        chord.forEach((freq, i) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = i === 0 ? 'sine' : 'triangle'
          osc.frequency.setValueAtTime(freq, now)
          gain.gain.setValueAtTime(0.0001, now)
          gain.gain.exponentialRampToValueAtTime(0.028 / (i + 1), now + 0.25)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8)
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.start(now)
          osc.stop(now + 1.85)
        })
      }

      let step = 0
      playPulse(step)
      timerRef.current = setInterval(() => {
        step += 1
        playPulse(step)
      }, 1900)
    } catch {
      // Ignore if autoplay audio context is restricted
    }
  }

  useEffect(() => {
    return () => stopAudio()
  }, [])

  const handleToggleTrack = (idx) => {
    const track = tracks[idx]
    if (!track) return
    if (idx === safeIndex && isPlaying) {
      setIsPlaying(false)
      stopAudio()
      return
    }
    setActiveIndex(idx)
    setIsPlaying(true)
    stopAudio()
    if (track.audioSrc) {
      const el = new Audio(track.audioSrc)
      audioElRef.current = el
      el.onended = () => setIsPlaying(false)
      el.play().catch(() => {
        startAmbientPreview(idx)
      })
    } else {
      startAmbientPreview(idx)
    }
  }

  return (
    <section id="music" className="band bg-black">
      {/* 1. Discography Header + Auto-Scrolling Cover Deck */}
      <div className="wrap">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="kicker">DISCOGRAPHY</span>
            <h2 className="text-[clamp(34px,5vw,60px)] leading-[1.04] tracking-[-0.025em] font-normal text-white">
              Selected{' '}
              <em className="font-serif-italic text-[#00D4FF]">releases</em>
            </h2>
          </div>
          <p className="text-[15px] text-white/60 max-w-xs">
            Hover to pause the catalog deck or stream on your favorite platform below.
          </p>
        </div>
      </div>

      {/* Infinite Horizontal Cover Deck */}
      <div className="w-full overflow-hidden py-4">
        <div className="animate-deck gap-6 pl-6">
          {deckItems.map((item, idx) => (
            <a
              key={`${item.id}-${idx}`}
              href={item.streamUrl}
              className="group block w-[260px] sm:w-[310px] shrink-0 transition-transform duration-300 hover:-translate-y-1.5 hover:scale-[1.02]"
            >
              <div className="relative aspect-square rounded-[14px] overflow-hidden bg-[#141414] border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
                <img
                  src={item.cover}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-60 group-hover:opacity-85 transition-opacity" />
                <span className="absolute bottom-3.5 right-3.5 w-10 h-10 rounded-full bg-black/75 border border-white/20 text-white flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-hover:bg-[#00D4FF] group-hover:text-[#050C1B] group-hover:border-[#00D4FF] transition-all duration-200">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-2">
                <h3 className="text-[20px] font-normal text-white group-hover:text-[#00D4FF] transition-colors truncate">
                  {item.title}
                </h3>
                <span className="text-[13px] text-white/55 shrink-0">
                  {item.type} · {item.year}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* 2. Streaming Platform Directory (Kweku Smoke clean 2-col horizontal-ruled list) */}
      <div className="wrap mt-16 sm:mt-20">
        <span className="kicker">LISTEN EVERYWHERE</span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 border-t border-white/[0.14]">
          {artistData.streamingPlatforms.map((platform) => (
            <a
              key={platform.name}
              href={platform.url}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between py-5 border-b border-white/[0.14] transition-colors"
            >
              <span className="text-[22px] sm:text-[26px] font-normal tracking-[-0.02em] text-white group-hover:text-[#00D4FF] transition-colors">
                {platform.name}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[13px] border border-white/30 text-white group-hover:bg-[#00D4FF] group-hover:border-[#00D4FF] group-hover:text-[#050C1B] transition-all">
                Play
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* 3. Interactive Tracklist + Audio Preview Band (dark ink #0c0c0c) */}
      <div className="mt-20 bg-[#0c0c0c] border-y border-white/[0.08] py-16 sm:py-20">
        <div className="wrap">
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-12 items-center">
            {/* Tracklist */}
            <div>
              <span className="kicker">FEATURED TRACKS</span>
              <h3 className="text-[clamp(28px,3.6vw,44px)] leading-[1.08] tracking-[-0.025em] font-normal text-white mb-7">
                Stream the{' '}
                <em className="font-serif-italic text-[#00D4FF]">essentials</em>
              </h3>

              <ul className="border-t border-white/[0.14]">
                {artistData.featuredTracks.map((track, idx) => {
                  const isCurrent = idx === activeIndex
                  const playingThis = isCurrent && isPlaying
                  return (
                    <li
                      key={track.number}
                      className="border-b border-white/[0.14]"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleTrack(idx)}
                        className="w-full py-4 flex items-center justify-between gap-4 text-left group cursor-pointer"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <span className="font-serif-italic text-[22px] text-[#00D4FF] w-7 shrink-0">
                            {track.number}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`text-[19px] sm:text-[21px] truncate transition-colors ${
                                isCurrent
                                  ? 'text-[#00D4FF]'
                                  : 'text-white group-hover:text-[#00D4FF]'
                              }`}
                            >
                              {track.title}
                            </p>
                            <p className="text-[13px] text-white/55 truncate">
                              {track.feat} · {track.album}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <span className="hidden sm:inline text-[13px] text-white/45">
                            {track.duration}
                          </span>
                          <span
                            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                              playingThis
                                ? 'bg-[#00D4FF] border-[#00D4FF] text-[#050C1B]'
                                : 'border-white/25 text-white group-hover:border-[#00D4FF] group-hover:text-[#00D4FF]'
                            }`}
                          >
                            {playingThis ? (
                              <Pause className="w-4 h-4 fill-current" />
                            ) : (
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            )}
                          </span>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>

            {/* Right Interactive Player Card */}
            <div className="relative rounded-[14px] bg-[#141414] border border-white/[0.1] p-6 sm:p-8 overflow-hidden">
              <div
                className="absolute -top-24 -right-24 w-64 h-64 rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(0,212,255,0.22) 0%, transparent 70%)',
                }}
              />
              <div className="relative z-10 flex flex-col sm:flex-row lg:flex-col gap-6 items-start sm:items-center lg:items-start">
                <div className="relative w-full sm:w-44 lg:w-full aspect-square lg:aspect-[16/10] rounded-[12px] overflow-hidden bg-black border border-white/10">
                  <img
                    src={activeTrack.cover}
                    alt={activeTrack.title}
                    className={`w-full h-full object-cover transition-transform duration-700 ${
                      isPlaying ? 'scale-105' : 'scale-100'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#00D4FF]">
                      <Disc3
                        className={`w-4 h-4 ${isPlaying ? 'animate-spin' : ''}`}
                      />
                      {isPlaying
                        ? activeTrack.audioSrc
                          ? 'Now Playing Audio'
                          : 'Playing Synth Demo'
                        : 'Ready to Preview'}
                    </span>
                    <span className="text-[12px] text-white/70">
                      {activeTrack.bpm}
                    </span>
                  </div>
                </div>

                <div className="w-full">
                  <span className="text-[12px] uppercase tracking-[0.16em] text-white/50">
                    {activeTrack.album}
                  </span>
                  <h4 className="mt-1 text-[28px] leading-tight text-white">
                    {activeTrack.title}
                  </h4>
                  <p className="text-[14px] text-white/60 mt-1">
                    {artistData.name} · {activeTrack.feat}
                  </p>

                  {/* Visualizer Bars */}
                  <div className="mt-6 flex items-end gap-1.5 h-8">
                    {[42, 76, 55, 92, 65, 84, 48, 96, 62, 78, 52, 88, 60, 72, 44, 80].map(
                      (h, i) => (
                        <span
                          key={i}
                          style={{
                            height: isPlaying ? `${h}%` : '22%',
                            transitionDelay: `${i * 18}ms`,
                          }}
                          className={`flex-1 rounded-full transition-all duration-300 ${
                            isPlaying
                              ? 'bg-[#00D4FF] animate-pulse'
                              : 'bg-white/20'
                          }`}
                        />
                      )
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => handleToggleTrack(activeIndex)}
                      className="btn-pill btn-pill-solid flex-1"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-4 h-4 fill-current" />
                          Pause Preview
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current" />
                          Play Demo Preview
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
