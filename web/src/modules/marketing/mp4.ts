import { MAX_BYTES } from './assets.ts'

/** A phone's clip is often a MOV and bigger than what we keep: the browser makes an MP4 of it that fits, before it is sent */
export const needsMp4 = (type: string, bytes: number) => type === 'video/quicktime' || (type === 'video/mp4' && bytes > MAX_BYTES)

const SOUND = 128_000, BEST = 8_000_000, LEAST = 1_000_000
/** How sharp a clip this long can be and still fit: bits a second for the picture, and its short side. Null: too long */
export function room(seconds: number, now: number, limit = MAX_BYTES): { bits: number; side: number } | null {
  if (!(seconds > 0)) return null
  // A tenth stays free, because an encoder only aims at its number
  const fits = Math.floor((limit * 8 * 0.9) / seconds - SOUND)
  if (fits < LEAST) return null
  const bits = Math.min(BEST, fits, Math.max(LEAST, Math.round(now)))
  return { bits, side: fits < 2_500_000 ? 720 : 1080 }
}

const CANT = 'This browser can’t turn the clip into an MP4. Try it in Chrome or Safari, or save it as an MP4 under 25 MB first.'

/** The same clip as an MP4 that fits, or why not. The picture is only made again when it has to be; where it was filmed isn't kept */
export async function toMp4(file: File, tell?: (share: number) => void): Promise<File | string> {
  const { BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, MP4, Output, Quality, QTFF } = await import('mediabunny')
  const make = async (limit: number): Promise<File | string> => {
    const input = new Input({ source: new BlobSource(file), formats: [MP4, QTFF] })
    try { return await from(input, limit) } finally { input.dispose() }
  }
  const from = async (input: InstanceType<typeof Input>, limit: number): Promise<File | string> => {
    const video = await input.getPrimaryVideoTrack()
    if (!video) return 'There’s no picture in this clip.'
    const seconds = await input.computeDuration()
    const [w, h, codec] = await Promise.all([video.getDisplayWidth(), video.getDisplayHeight(), video.getCodec()])
    const to = room(seconds, (file.size * 8) / seconds, limit)
    if (!to) return `It’s too long to fit: ${Math.floor((MAX_BYTES * 8 * 0.9) / (LEAST + SOUND) / 60)} minutes at most.`
    const small = Math.min(w, h), again = codec !== 'avc' || file.size > limit * 0.95
    const k = Math.min(1, to.side / small), even = (n: number) => Math.round((n * k) / 2) * 2
    const target = new BufferTarget()
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target })
    const run = await Conversion.init({
      input, output, tracks: 'primary', tags: {}, showWarnings: false,
      video: again ? { codec: 'avc', forceTranscode: true, quality: new Quality({ bitrate: to.bits }), ...(k < 1 ? { width: even(w), height: even(h), fit: 'fill' as const } : {}) } : {},
      audio: { codec: 'aac' },
    })
    // Never a clip that lost its sound on the way
    if (!run.isValid || run.discardedTracks.some(t => t.reason !== 'max_track_count_of_type_reached' && t.reason !== 'discarded_by_user')) return CANT
    run.onProgress = tell
    await run.execute()
    return target.buffer ? new File([target.buffer], file.name.replace(/\.[a-z0-9]{2,5}$/i, '') + '.mp4', { type: 'video/mp4' }) : CANT
  }
  try {
    const first = await make(MAX_BYTES)
    return typeof first === 'string' || first.size <= MAX_BYTES ? first : await make(Math.floor(MAX_BYTES * (MAX_BYTES / first.size) * 0.9))
  } catch (e) {
    console.error('mp4', e instanceof Error ? e.message : e)
    return CANT
  }
}
