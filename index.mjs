import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const limits = { timeout: 180_000, maxBuffer: 8 * 1024 * 1024 }
function validateTiming({ width, height, fps, frames }) {
  if (![width, height].every(n => Number.isSafeInteger(n) && n > 0 && n <= 4096 && n % 2 === 0) ||
      !Number.isInteger(fps) || fps < 1 || fps > 120 ||
      !Number.isInteger(frames) || frames < 1 || frames > fps * 30) {
    throw new RangeError('invalid size or timing')
  }
}

// The caller owns the paths. Read back the actual video before accepting it.
export function inspectClip(path, spec) {
  validateTiming(spec)
  const raw = execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams',
    '-of', 'json', '-i', path], limits)
  const streams = JSON.parse(raw).streams
  const v = streams.find(s => s.codec_type === 'video')
  const [num, den] = (v?.avg_frame_rate ?? '').split('/').map(Number)
  if (!v || streams.length !== 1 || v.width !== spec.width || v.height !== spec.height ||
      +v.nb_read_frames !== spec.frames || num / den !== spec.fps ||
      !Number.isFinite(+v.duration) || Math.abs(+v.duration - spec.frames / spec.fps) > 0.0001) {
    throw new Error('clip does not match requested frames, geometry or rate')
  }
  execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-nostdin', '-i', path, '-map', '0:v:0', '-f', 'null', '-'], limits)
  return { frames: +v.nb_read_frames, fps: num / den, seconds: +v.duration, width: v.width, height: v.height }
}

// A simple deterministic preview for a still. No neural model is used.
export function pushIn({ start, width, height, fps, frames }) {
  validateTiming({ width, height, fps, frames })
  if (!Buffer.isBuffer(start) || !start.length) throw new TypeError('missing start image')
  const dir = mkdtempSync(join(tmpdir(), 'preview-'))
  const output = join(dir, 'preview.mp4')
  try {
    const filter = 'scale=' + width + ':' + height + ':force_original_aspect_ratio=increase,' +
      'crop=' + width + ':' + height + ',setsar=1,zoompan=z=1+0.08*on/' + Math.max(1, frames - 1) +
      ':x=iw/2-iw/zoom/2:y=ih/2-ih/zoom/2:d=' + frames + ':s=' + width + 'x' + height + ':fps=' + fps
    execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-f', 'png_pipe', '-i', 'pipe:0',
      '-vf', filter, '-frames:v', String(frames), '-an', '-pix_fmt', 'yuv420p', '-c:v', 'libx264',
      '-threads', '2', '-n', output], { ...limits, input: start })
    inspectClip(output, { width, height, fps, frames })
    return readFileSync(output)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

export async function generateClip({ prompt, start, end, width, height, fps, frames }, provider) {
  const spec = { width, height, fps, frames }
  validateTiming(spec)
  if (typeof prompt !== 'string' || !prompt.trim()) throw new TypeError('missing prompt')
  if (end !== undefined && start === undefined) throw new TypeError('end requires start')
  for (const image of [start, end]) {
    if (image !== undefined && (!Buffer.isBuffer(image) || !image.length)) throw new TypeError('invalid image')
  }
  const mode = end ? 'endpoints' : start ? 'image' : 'text'
  if (!Array.isArray(provider?.modes) || !provider.modes.includes(mode)) throw new Error('unsupported mode: ' + mode)
  const bytes = await provider.render({ ...spec, prompt, mode,
    start: start && Buffer.from(start), end: end && Buffer.from(end) })
  if (!Buffer.isBuffer(bytes) || !bytes.length) throw new TypeError('expected clip bytes')
  const dir = mkdtempSync(join(tmpdir(), 'check-'))
  const file = join(dir, 'clip.mp4')
  try {
    writeFileSync(file, bytes, { flag: 'wx' })
    const measured = inspectClip(file, spec)
    return { bytes, measured }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
