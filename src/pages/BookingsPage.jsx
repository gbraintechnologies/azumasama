import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Mail, ArrowUpRight, ArrowLeft } from 'lucide-react'
import { useSiteData } from '../context/SiteDataContext'

const makeInitialForm = (defaultEventType) => ({
  name: '',
  organisation: '',
  email: '',
  phone: '',
  eventDate: '',
  cityVenue: '',
  eventType: defaultEventType || 'Concert or festival',
  budget: '',
  details: '',
  consent: false,
})

/**
 * Dedicated Bookings Page (`/bookings`) — Kweku Smoke `/bookings` Reference:
 * Submits real promoter inquiries directly to `/api/bookings` so they appear in the Admin Portal Inbox.
 */
export default function BookingsPage() {
  const { data: artistData } = useSiteData()
  const { booking } = artistData
  const [form, setForm] = useState(() => makeInitialForm(booking.eventTypes?.[0]))
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || 'Could not send booking inquiry.')
      }
      setSubmitted(true)
    } catch (err) {
      setErrorMsg(err.message || 'Could not send booking inquiry.')
    } finally {
      setSubmitting(false)
    }
  }

  const mailtoHref = `mailto:${booking.contacts[0].value}?subject=${encodeURIComponent(
    `Booking Inquiry — ${form.eventType} (${form.cityVenue || 'TBD'})`
  )}&body=${encodeURIComponent(
    `Name: ${form.name}\nOrganisation: ${form.organisation}\nEmail: ${form.email}\nPhone: ${form.phone}\nEvent Date: ${form.eventDate}\nCity & Venue: ${form.cityVenue}\nEvent Type: ${form.eventType}\nBudget: ${form.budget}\n\nDetails:\n${form.details}`
  )}`

  return (
    <main className="min-h-screen bg-black text-white">
      {/* Page Hero Banner */}
      <section
        className="relative pt-32 sm:pt-40 pb-14 sm:pb-20 border-b border-white/[0.08] overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(90% 100% at 85% 0%, rgba(0, 212, 255, 0.2), transparent 60%)',
        }}
      >
        <div className="wrap">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.18em] text-white/55 hover:text-[#00D4FF] transition-colors mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>

          <span className="kicker">{booking.kicker}</span>
          <h1 className="text-[clamp(44px,8vw,96px)] leading-[0.96] tracking-[-0.035em] font-normal text-white max-w-4xl">
            Book{' '}
            <em className="font-serif-italic text-[#00D4FF]">
              {artistData.name}
            </em>
          </h1>
          <p className="mt-6 text-[17px] sm:text-[19px] leading-[1.6] text-white/65 max-w-2xl">
            {booking.intro}
          </p>
        </div>
      </section>

      {/* 2-Column Editorial Booking Inquiry Layout */}
      <section className="band bg-[#0c0c0c]">
        <div className="wrap">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-12 items-start">
            {/* Left Direct Contacts & Routing Notes */}
            <div>
              <span className="kicker">DIRECT CHANNELS</span>
              <h2 className="text-[clamp(28px,3.8vw,44px)] leading-[1.08] tracking-[-0.025em] font-normal text-white">
                {booking.headingPrefix}{' '}
                <em className="font-serif-italic text-[#00D4FF]">
                  {booking.headingAccent}
                </em>
              </h2>

              <p className="mt-5 text-[15px] leading-[1.68] text-white/60">
                {booking.note}
              </p>

              {/* Direct Management Email List */}
              <div className="mt-9 border-t border-white/[0.14]">
                {booking.contacts.map((contact) => (
                  <a
                    key={contact.label}
                    href={contact.href}
                    className="group flex items-center justify-between py-4 border-b border-white/[0.14]"
                  >
                    <div>
                      <span className="block text-[11px] uppercase tracking-[0.16em] text-white/45">
                        {contact.label}
                      </span>
                      <span className="text-[17px] text-white group-hover:text-[#00D4FF] transition-colors">
                        {contact.value}
                      </span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-white/45 group-hover:text-[#00D4FF] transition-colors" />
                  </a>
                ))}
              </div>

              {/* Technical / Rider Info Card */}
              <div className="mt-8 rounded-[12px] bg-black/70 border border-white/[0.08] p-5">
                <span className="block text-[11px] uppercase tracking-[0.16em] text-[#00D4FF] mb-2">
                  Response Window
                </span>
                <p className="text-[14px] text-white/60 leading-relaxed">
                  Our booking desk reviews every request within 48 hours. Technical
                  riders, stage plots, and press kits are shared upon date hold.
                </p>
              </div>
            </div>

            {/* Right Dark Form Panel (#141414 card, #000000 inputs) */}
            <div className="rounded-[14px] bg-[#141414] border border-white/[0.09] p-6 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
              {!submitted ? (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="block text-[13px] text-white/65 mb-2">
                        Your name *
                      </span>
                      <input
                        type="text"
                        name="name"
                        autoComplete="name"
                        required
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Alex Mensah"
                        className="w-full rounded-[8px] bg-black border border-white/[0.14] px-4 py-3.5 text-[15px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#00D4FF]"
                      />
                    </label>

                    <label className="block">
                      <span className="block text-[13px] text-white/65 mb-2">
                        Organisation
                      </span>
                      <input
                        type="text"
                        name="organisation"
                        autoComplete="organization"
                        value={form.organisation}
                        onChange={handleChange}
                        placeholder="Promoter / Agency / Brand"
                        className="w-full rounded-[8px] bg-black border border-white/[0.14] px-4 py-3.5 text-[15px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#00D4FF]"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="block text-[13px] text-white/65 mb-2">
                        Email *
                      </span>
                      <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@agency.com"
                        className="w-full rounded-[8px] bg-black border border-white/[0.14] px-4 py-3.5 text-[15px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#00D4FF]"
                      />
                    </label>

                    <label className="block">
                      <span className="block text-[13px] text-white/65 mb-2">
                        Phone
                      </span>
                      <input
                        type="tel"
                        name="phone"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+233 / +44 / +1"
                        className="w-full rounded-[8px] bg-black border border-white/[0.14] px-4 py-3.5 text-[15px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#00D4FF]"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="block text-[13px] text-white/65 mb-2">
                        Event date *
                      </span>
                      <input
                        type="date"
                        name="eventDate"
                        required
                        value={form.eventDate}
                        onChange={handleChange}
                        className="w-full rounded-[8px] bg-black border border-white/[0.14] px-4 py-3.5 text-[15px] text-white [color-scheme:dark] focus:outline-none focus:border-[#00D4FF]"
                      />
                    </label>

                    <label className="block">
                      <span className="block text-[13px] text-white/65 mb-2">
                        City and venue *
                      </span>
                      <input
                        type="text"
                        name="cityVenue"
                        required
                        value={form.cityVenue}
                        onChange={handleChange}
                        placeholder="Accra · Main Arena"
                        className="w-full rounded-[8px] bg-black border border-white/[0.14] px-4 py-3.5 text-[15px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#00D4FF]"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="block text-[13px] text-white/65 mb-2">
                        Type of event
                      </span>
                      <select
                        name="eventType"
                        value={form.eventType}
                        onChange={handleChange}
                        className="w-full rounded-[8px] bg-black border border-white/[0.14] px-4 py-3.5 text-[15px] text-white focus:outline-none focus:border-[#00D4FF]"
                      >
                        {booking.eventTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="block text-[13px] text-white/65 mb-2">
                        Budget range (optional)
                      </span>
                      <input
                        type="text"
                        name="budget"
                        value={form.budget}
                        onChange={handleChange}
                        placeholder="e.g. $5,000 – $15,000"
                        className="w-full rounded-[8px] bg-black border border-white/[0.14] px-4 py-3.5 text-[15px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#00D4FF]"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="block text-[13px] text-white/65 mb-2">
                      Tell us more *
                    </span>
                    <textarea
                      name="details"
                      rows={4}
                      required
                      value={form.details}
                      onChange={handleChange}
                      placeholder="Set length, expected attendance, production specs, travel details..."
                      className="w-full rounded-[8px] bg-black border border-white/[0.14] px-4 py-3.5 text-[15px] text-white placeholder:text-white/30 focus:outline-none focus:border-[#00D4FF] resize-y"
                    />
                  </label>

                  <label className="flex items-start gap-3 text-[13px] text-white/60 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      name="consent"
                      required
                      checked={form.consent}
                      onChange={handleChange}
                      className="mt-0.5 w-4 h-4 accent-[#00D4FF] cursor-pointer"
                    />
                    <span>
                      I agree that Azumasama’s management team may contact me regarding
                      this booking request.
                    </span>
                  </label>

                  {errorMsg && (
                    <p className="text-[13px] text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-[8px] px-4 py-2.5">
                      {errorMsg}
                    </p>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-pill btn-pill-solid w-full sm:w-auto disabled:opacity-60"
                    >
                      {submitting ? 'Sending...' : 'Send booking request'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="py-12 text-center space-y-5">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#00D4FF]/15 border border-[#00D4FF]/40 text-[#00D4FF] flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-[28px] text-white">
                    Booking request{' '}
                    <em className="font-serif-italic text-[#00D4FF]">received</em>
                  </h3>
                  <p className="text-[15px] text-white/65 max-w-md mx-auto leading-relaxed">
                    Thank you, <span className="text-white">{form.name}</span>. Your
                    inquiry for <span className="text-white">{form.cityVenue}</span> on{' '}
                    <span className="text-white">{form.eventDate}</span> has been logged.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a href={mailtoHref} className="btn-pill btn-pill-solid">
                      <Mail className="w-4 h-4" />
                      Open in Email App
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setForm(makeInitialForm(booking.eventTypes?.[0]))
                        setSubmitted(false)
                      }}
                      className="btn-pill btn-pill-ghost"
                    >
                      Send another inquiry
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
