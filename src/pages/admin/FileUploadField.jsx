import { useRef, useState } from 'react'
import { Upload, Trash2, Film, Music, Image as ImageIcon, Loader2 } from 'lucide-react'

/**
 * Artist-friendly drag-and-drop / click-to-upload media box.
 * Uploads directly to `/api/admin/upload` and returns the served `/uploads/...` URL.
 */
export default function FileUploadField({
  label,
  hint,
  value,
  onChange,
  token,
  mediaType = 'image', // 'image' | 'video' | 'audio'
  allowClear = false,
}) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')

  const acceptMap = {
    image: 'image/jpeg,image/png,image/webp,image/gif',
    video: 'video/mp4,video/webm,video/quicktime',
    audio: 'audio/mpeg,audio/wav,audio/mp4,audio/x-m4a',
  }

  const uploadFile = async (file) => {
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(body.error || 'Upload failed')
      }
      onChange(body.url)
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) uploadFile(file)
  }

  const Icon =
    mediaType === 'video' ? Film : mediaType === 'audio' ? Music : ImageIcon

  return (
    <div className="space-y-2">
      {label && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-medium text-white/80">{label}</span>
          {allowClear && value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 text-[11px] text-white/50 hover:text-rose-400 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`rounded-[12px] border border-dashed transition-colors p-4 bg-black/60 ${
          dragOver
            ? 'border-[#00D4FF] bg-[#00D4FF]/10'
            : 'border-white/15 hover:border-white/30'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Live Media Preview */}
          {value ? (
            mediaType === 'image' ? (
              <div className="w-20 h-20 rounded-[10px] overflow-hidden bg-[#141414] border border-white/10 shrink-0 flex items-center justify-center">
                <img
                  src={value}
                  alt={label || 'Preview'}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : mediaType === 'video' ? (
              <div className="w-32 h-20 rounded-[10px] overflow-hidden bg-[#141414] border border-white/10 shrink-0">
                <video
                  key={value}
                  src={value}
                  muted
                  playsInline
                  controls
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-full sm:w-52 shrink-0">
                <audio key={value} src={value} controls className="w-full h-9" />
              </div>
            )
          ) : (
            <div className="w-16 h-16 rounded-[10px] bg-white/[0.04] border border-white/10 flex items-center justify-center text-white/35 shrink-0">
              <Icon className="w-6 h-6" />
            </div>
          )}

          {/* Upload Trigger & Current Path */}
          <div className="flex-1 min-w-0 space-y-2 w-full">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#050C1B] text-[13px] font-medium hover:bg-[#00D4FF] transition-colors cursor-pointer disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    {value ? 'Replace File' : `Upload ${mediaType}`}
                  </>
                )}
              </button>
              <span className="text-[12px] text-white/45">
                or drag & drop here
              </span>
            </div>

            {hint && <p className="text-[12px] text-white/45">{hint}</p>}

            <input
              type="text"
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder={`Or paste ${mediaType} URL...`}
              className="w-full rounded-[8px] bg-[#0c0c0c] border border-white/10 px-3 py-1.5 text-[12px] text-white/75 placeholder:text-white/25 focus:outline-none focus:border-[#00D4FF]"
            />
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={acceptMap[mediaType]}
          onChange={(e) => uploadFile(e.target.files?.[0])}
          className="hidden"
        />
      </div>

      {error && (
        <p className="text-[12px] text-rose-400">{error}</p>
      )}
    </div>
  )
}
