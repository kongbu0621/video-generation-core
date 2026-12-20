import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { pushIn, inspectClip } from './index.mjs'
const start = execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc=size=360x640',
  '-frames:v', '1', '-threads', '1', '-c:v', 'png', '-f', 'image2pipe', '-'])
const path = mkdtempSync('demo-') + '/push.mp4'
const spec = { width: 360, height: 640, fps: 24, frames: 48 }
writeFileSync(path, pushIn({ ...spec, start }), { flag: 'wx' })
console.log('Local push-in', path, inspectClip(path, spec))
