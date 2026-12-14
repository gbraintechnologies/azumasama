import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import express from 'express'
import multer from 'multer'
import { artistData as defaultArtistData } from '../src/data/artistData.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')
const DATA_DIR = path.join(__dirname, 'data')
const UPLOADS_DIR = path.join(__dirname, 'uploads')
const DIST_DIR = path.join(ROOT_DIR, 'dist')

const SITE_FILE = path.join(DATA_DIR, 'site-content.json')
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json')
const RSVPS_FILE = path.join(DATA_DIR, 'rsvps.json')
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json')

// Lightweight .env loader (does not override existing process.env)
function loadEnvFile() {
  const envPath = path.join(ROOT_DIR, '.env')
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq === -1) continue
    const key = line.slice(0, eq).trim()
    const val = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '')
    if (!(key in process.env)) {
      process.env[key] = val
    }
  }
}

loadEnvFile()

fs.mkdirSync(DATA_DIR, { recursive: true })
fs.mkdirSync(UPLOADS_DIR, { recursive: true })

const PORT = Number(process.env.PORT || 4000)
const JWT_SECRET =
  process.env.ADMIN_JWT_SECRET ||
  'azumasama-fallback-secret-set-ADMIN_JWT_SECRET-in-env'

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback
    return JSON.parse(fs.readFileSync(filePath, 'utf8'))
  } catch {
    return fallback
  }
}

function writeJsonAtomic(filePath, data) {
  const tempPath = `${filePath}.${process.pid}.tmp`
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(tempPath, filePath)
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return { salt, hash }
}

function verifyPassword(password, record) {
  const candidate = crypto.scryptSync(password, record.salt, 64)
  const stored = Buffer.from(record.hash, 'hex')
  if (candidate.length !== stored.length) return false
  return crypto.timingSafeEqual(candidate, stored)
}

function ensureAdminAuth() {
  if (fs.existsSync(AUTH_FILE)) {
    return readJson(AUTH_FILE, null)
  }
  const email = (process.env.ADMIN_EMAIL || 'admin@azumasama.com').toLowerCase()
  const password = process.env.ADMIN_PASSWORD || 'azuma2026'
  const { salt, hash } = hashPassword(password)
  const record = { email, salt, hash, updatedAt: new Date().toISOString() }
  writeJsonAtomic(AUTH_FILE, record)
  return record
}

function ensureSiteData() {
  if (!fs.existsSync(SITE_FILE)) {
    writeJsonAtomic(SITE_FILE, defaultArtistData)
    return defaultArtistData
  }
  return readJson(SITE_FILE, defaultArtistData)
}

function createToken(email) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const payload = Buffer.from(
    JSON.stringify({
      sub: email,
      role: 'admin',
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7 days
    })
  ).toString('base64url')
  const sig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url')
  return `${header}.${payload}.${sig}`
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [header, payload, sig] = parts
  const expected = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url')
  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null
    return decoded
  } catch {
    return null
  }
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
  const decoded = verifyToken(token)
  if (!decoded) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in.' })
  }
  req.admin = decoded
  next()
}

// Configure safe media uploads (images, mp4/webm videos, mp3/wav audio)
const ALLOWED_EXTS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.mp4',
  '.webm',
  '.mov',
  '.mp3',
  '.wav',
  '.m4a',
])

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase()
    const base = path
      .basename(file.originalname || 'media', ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40)
    const unique = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`
    cb(null, `${base || 'file'}-${unique}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 150 * 1024 * 1024 }, // 150MB for HD hero videos
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase()
    if (!ALLOWED_EXTS.has(ext)) {
      return cb(new Error(`Unsupported file type (${ext}). Use JPG, PNG, WebP, MP4, WebM, MP3, or WAV.`))
    }
    cb(null, true)
  },
})

ensureAdminAuth()
ensureSiteData()

const app = express()
app.use(express.json({ limit: '4mb' }))

// Serve uploaded media cleanly (supports Range requests for MP4 streaming)
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    maxAge: '7d',
  })
)

// --- PUBLIC ROUTES ---

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'azumasama-cms' })
})

app.get('/api/site', (_req, res) => {
  res.json(ensureSiteData())
})

app.post('/api/bookings', (req, res) => {
  const body = req.body || {}
  const name = String(body.name || '').trim()
  const email = String(body.email || '').trim()
  const eventDate = String(body.eventDate || '').trim()
  const cityVenue = String(body.cityVenue || '').trim()
  const details = String(body.details || '').trim()

  if (!name || !email || !eventDate || !cityVenue || !details) {
    return res.status(400).json({ error: 'Please complete all required booking fields.' })
  }

  const bookings = readJson(BOOKINGS_FILE, [])
  const entry = {
    id: `bk_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    name,
    organisation: String(body.organisation || '').trim(),
    email,
    phone: String(body.phone || '').trim(),
    eventDate,
    cityVenue,
    eventType: String(body.eventType || 'Concert or festival').trim(),
    budget: String(body.budget || '').trim(),
    details,
    status: 'new',
    notes: '',
    createdAt: new Date().toISOString(),
  }

  bookings.unshift(entry)
  writeJsonAtomic(BOOKINGS_FILE, bookings)
  res.status(201).json({ ok: true, booking: entry })
})

app.post('/api/rsvps', (req, res) => {
  const body = req.body || {}
  const email = String(body.email || '').trim().toLowerCase()
  const showId = String(body.showId || '').trim()
  const city = String(body.city || '').trim()
  const date = String(body.date || '').trim()

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' })
  }

  const rsvps = readJson(RSVPS_FILE, [])
  const entry = {
    id: `rsvp_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    email,
    showId,
    city,
    date,
    createdAt: new Date().toISOString(),
  }
  rsvps.unshift(entry)
  writeJsonAtomic(RSVPS_FILE, rsvps)
  res.status(201).json({ ok: true, rsvp: entry })
})

// --- ADMIN AUTH ROUTES ---

app.post('/api/admin/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')

  const authRecord = ensureAdminAuth()
  if (!authRecord || email !== authRecord.email || !verifyPassword(password, authRecord)) {
    return res.status(401).json({ error: 'Invalid email or password.' })
  }

  const token = createToken(authRecord.email)
  res.json({ ok: true, token, email: authRecord.email })
})

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ ok: true, email: req.admin.sub })
})

app.post('/api/admin/password', requireAdmin, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '')
  const newPassword = String(req.body?.newPassword || '')
  const newEmail = String(req.body?.newEmail || '').trim().toLowerCase()

  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' })
  }

  const authRecord = ensureAdminAuth()
  if (!verifyPassword(currentPassword, authRecord)) {
    return res.status(401).json({ error: 'Current password is incorrect.' })
  }

  const { salt, hash } = hashPassword(newPassword)
  const updated = {
    email: newEmail && newEmail.includes('@') ? newEmail : authRecord.email,
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  }
  writeJsonAtomic(AUTH_FILE, updated)
  const token = createToken(updated.email)
  res.json({ ok: true, email: updated.email, token })
})

// --- PROTECTED ADMIN CMS ROUTES ---

app.put('/api/admin/site', requireAdmin, (req, res) => {
  const incoming = req.body
  if (!incoming || typeof incoming !== 'object' || !incoming.name) {
    return res.status(400).json({ error: 'Invalid site payload.' })
  }
  writeJsonAtomic(SITE_FILE, incoming)
  res.json({ ok: true, data: incoming })
})

app.post('/api/admin/site/reset', requireAdmin, (_req, res) => {
  writeJsonAtomic(SITE_FILE, defaultArtistData)
  res.json({ ok: true, data: defaultArtistData })
})

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'File upload failed.' })
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file received.' })
    }
    res.json({
      ok: true,
      url: `/uploads/${req.file.filename}`,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    })
  })
})

app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
  const bookings = readJson(BOOKINGS_FILE, [])
  res.json({ bookings })
})

app.patch('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const { id } = req.params
  const bookings = readJson(BOOKINGS_FILE, [])
  const idx = bookings.findIndex((b) => b.id === id)
  if (idx === -1) {
    return res.status(404).json({ error: 'Booking request not found.' })
  }
  const allowedStatuses = new Set(['new', 'reviewed', 'confirmed', 'declined'])
  if (req.body?.status && allowedStatuses.has(req.body.status)) {
    bookings[idx].status = req.body.status
  }
  if (typeof req.body?.notes === 'string') {
    bookings[idx].notes = req.body.notes
  }
  writeJsonAtomic(BOOKINGS_FILE, bookings)
  res.json({ ok: true, booking: bookings[idx] })
})

app.delete('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const { id } = req.params
  const bookings = readJson(BOOKINGS_FILE, [])
  const next = bookings.filter((b) => b.id !== id)
  writeJsonAtomic(BOOKINGS_FILE, next)
  res.json({ ok: true })
})

app.get('/api/admin/rsvps', requireAdmin, (_req, res) => {
  const rsvps = readJson(RSVPS_FILE, [])
  res.json({ rsvps })
})

app.delete('/api/admin/rsvps/:id', requireAdmin, (req, res) => {
  const { id } = req.params
  const rsvps = readJson(RSVPS_FILE, [])
  writeJsonAtomic(
    RSVPS_FILE,
    rsvps.filter((r) => r.id !== id)
  )
  res.json({ ok: true })
})

// Production static SPA serving (handles both main domain & admin. subdomain)
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return next()
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`Azumasama API server running on http://localhost:${PORT}`)
})
