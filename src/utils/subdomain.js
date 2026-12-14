/**
 * Subdomain & URL helpers for the `admin.` Admin Portal architecture.
 * Works on production (`admin.azumasama.com` <-> `azumasama.com`)
 * AND locally (`admin.localhost:5173` <-> `localhost:5173`).
 */

export function isAdminSubdomain() {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname.toLowerCase()
  return host.startsWith('admin.')
}

export function getPublicSiteUrl() {
  if (typeof window === 'undefined') return '/'
  const { protocol, hostname, port } = window.location
  const portSuffix = port ? `:${port}` : ''
  if (hostname.toLowerCase().startsWith('admin.')) {
    return `${protocol}//${hostname.slice(6)}${portSuffix}/`
  }
  return '/'
}

export function getAdminSubdomainExample() {
  if (typeof window === 'undefined') return 'https://admin.azumasama.com'
  const { protocol, hostname, port } = window.location
  const portSuffix = port ? `:${port}` : ''
  if (hostname.toLowerCase().startsWith('admin.')) {
    return `${protocol}//${hostname}${portSuffix}`
  }
  return `${protocol}//admin.${hostname}${portSuffix}`
}

/**
 * Converts any YouTube watch/share/shorts URL into a clean autoplay embed URL
 * so the artist can simply paste a normal YouTube link from their browser.
 */
export function toYouTubeEmbedUrl(input) {
  if (!input || typeof input !== 'string') return ''
  const raw = input.trim()
  if (!raw) return ''
  if (raw.includes('/embed/')) {
    return raw.includes('autoplay=') ? raw : `${raw}${raw.includes('?') ? '&' : '?'}autoplay=1`
  }
  try {
    const u = new URL(raw)
    let id = ''
    if (u.hostname.includes('youtu.be')) {
      id = u.pathname.replace(/^\//, '').split('/')[0]
    } else if (u.pathname.startsWith('/shorts/')) {
      id = u.pathname.split('/')[2] || ''
    } else {
      id = u.searchParams.get('v') || ''
    }
    if (id) {
      return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`
    }
  } catch {
    // fallback if user pasted raw video ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
      return `https://www.youtube.com/embed/${raw}?autoplay=1&rel=0`
    }
  }
  return raw
}
