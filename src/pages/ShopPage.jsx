import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ShoppingBag, X, Check } from 'lucide-react'
import { useSiteData } from '../context/SiteDataContext'

/**
 * Dedicated Official Store Page (`/shop`) triggered by the top-right SHOP pill.
 */
export default function ShopPage() {
  const { data: artistData } = useSiteData()
  const shopItems = artistData.shopItems || []
  const [selectedSizes, setSelectedSizes] = useState(() =>
    Object.fromEntries(shopItems.map((item) => [item.id, item.sizes?.[0] || 'OS']))
  )
  const [bag, setBag] = useState([])
  const [bagOpen, setBagOpen] = useState(false)
  const [checkedOut, setCheckedOut] = useState(false)

  useEffect(() => {
    setSelectedSizes((prev) => {
      const next = { ...prev }
      for (const item of shopItems) {
        if (!next[item.id]) {
          next[item.id] = item.sizes?.[0] || 'OS'
        }
      }
      return next
    })
  }, [shopItems])

  const handleAddToBag = (item) => {
    const size = selectedSizes[item.id]
    setBag((prev) => {
      const existing = prev.find((i) => i.id === item.id && i.size === size)
      if (existing) {
        return prev.map((i) =>
          i.id === item.id && i.size === size ? { ...i, qty: i.qty + 1 } : i
        )
      }
      return [...prev, { ...item, size, qty: 1 }]
    })
    setCheckedOut(false)
    setBagOpen(true)
  }

  const handleRemove = (id, size) => {
    setBag((prev) => prev.filter((i) => !(i.id === id && i.size === size)))
  }

  const totalItems = bag.reduce((sum, item) => sum + item.qty, 0)
  const totalPrice = bag.reduce((sum, item) => sum + item.price * item.qty, 0)

  return (
    <main className="min-h-screen bg-black text-white">
      {/* Page Hero */}
      <section
        className="relative pt-32 sm:pt-40 pb-14 sm:pb-16 border-b border-white/[0.08]"
        style={{
          backgroundImage:
            'radial-gradient(85% 100% at 15% 0%, rgba(0, 212, 255, 0.18), transparent 60%)',
        }}
      >
        <div className="wrap flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.18em] text-white/55 hover:text-[#00D4FF] transition-colors mb-8"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Link>
            <span className="kicker">OFFICIAL STORE · DROP 01</span>
            <h1 className="text-[clamp(44px,8vw,92px)] leading-[0.96] tracking-[-0.035em] font-normal text-white">
              Cold Season{' '}
              <em className="font-serif-italic text-[#00D4FF]">Shop</em>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="btn-pill btn-pill-ghost self-start sm:self-auto"
          >
            <ShoppingBag className="w-4 h-4" />
            Bag ({totalItems})
          </button>
        </div>
      </section>

      {/* Merch Grid */}
      <section className="band bg-black">
        <div className="wrap">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {artistData.shopItems.map((item) => (
              <article
                key={item.id}
                className="group rounded-[14px] bg-[#0c0c0c] border border-white/[0.1] overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-[#141414] overflow-hidden flex items-center justify-center">
                  <img
                    src={item.image}
                    alt={item.name}
                    className={
                      item.isMascotArt
                        ? 'h-[72%] w-auto object-contain drop-shadow-[0_12px_36px_rgba(0,212,255,0.35)] transition-transform duration-500 group-hover:scale-105'
                        : 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
                    }
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/75 border border-white/15 text-[11px] uppercase tracking-[0.16em] text-[#00D4FF]">
                    {item.badge}
                  </span>
                </div>

                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-[11px] uppercase tracking-[0.16em] text-white/45">
                        {item.category}
                      </span>
                      <span className="font-serif-italic text-[26px] text-[#00D4FF]">
                        ${item.price}
                      </span>
                    </div>
                    <h2 className="mt-1 text-[24px] font-normal text-white">
                      {item.name}
                    </h2>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-white/60">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-white/[0.1] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      {item.sizes.map((size) => {
                        const active = selectedSizes[item.id] === size
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() =>
                              setSelectedSizes((prev) => ({
                                ...prev,
                                [item.id]: size,
                              }))
                            }
                            className={`px-3 h-9 rounded-full text-[12px] border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#00D4FF] border-[#00D4FF] text-[#050C1B] font-semibold'
                                : 'border-white/20 text-white/75 hover:border-white/50'
                            }`}
                          >
                            {size}
                          </button>
                        )
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddToBag(item)}
                      className="btn-pill btn-pill-solid !min-h-[42px] !py-2 !px-6 text-[14px]"
                    >
                      Add to bag
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Bag Drawer */}
      {bagOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBagOpen(false)
          }}
        >
          <div className="w-full max-w-md bg-[#0c0c0c] border-l border-white/15 h-full flex flex-col p-6">
            <div className="flex items-center justify-between pb-5 border-b border-white/12">
              <h2 className="text-[22px] text-white">
                Your <em className="font-serif-italic text-[#00D4FF]">Bag</em> ({totalItems})
              </h2>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label="Close bag"
                className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white hover:bg-[#00D4FF] hover:text-[#050C1B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-5 space-y-4">
              {bag.length === 0 ? (
                <p className="text-[15px] text-white/55 py-12 text-center">
                  Your bag is currently empty.
                </p>
              ) : (
                bag.map((item) => (
                  <div
                    key={`${item.id}-${item.size}`}
                    className="flex items-center justify-between gap-4 py-3 border-b border-white/10"
                  >
                    <div>
                      <p className="text-[15px] text-white">{item.name}</p>
                      <p className="text-[13px] text-white/55">
                        Size: {item.size} · Qty: {item.qty}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[15px] text-[#00D4FF]">
                        ${item.price * item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemove(item.id, item.size)}
                        className="text-[12px] text-white/45 hover:text-white cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-5 border-t border-white/12 space-y-4">
              <div className="flex items-center justify-between text-[17px]">
                <span className="text-white/65">Subtotal</span>
                <span className="text-white font-medium">${totalPrice}</span>
              </div>

              {checkedOut ? (
                <div className="rounded-[10px] bg-black border border-[#00D4FF]/40 p-4 text-center text-[14px] text-[#00D4FF] flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" />
                  Demo order reserved — connect Stripe/Shopify when ready.
                </div>
              ) : (
                <button
                  type="button"
                  disabled={bag.length === 0}
                  onClick={() => setCheckedOut(true)}
                  className="btn-pill btn-pill-solid w-full disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Demo Checkout
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
