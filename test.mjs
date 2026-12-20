import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { pushIn, generateClip } from './index.mjs'
const start = execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc=size=96x64',
  '-frames:v', '1', '-threads', '1', '-c:v', 'png', '-f', 'image2pipe', '-'])
const spec = { width: 96, height: 64, frames: 12, fps: 12 }
const request = { ...spec, prompt: 'push in', start }
test('independent preview and frame count measurement', async () => {
  const result = await generateClip(request, { modes: ['image'], render: pushIn })
  assert.deepEqual(result.measured, { ...spec, seconds: 1 })
})
test('endpoints cannot be silently dropped', async () => {
  await assert.rejects(generateClip({ ...request, end: start }, { modes: ['image'], render: assert.fail }), /unsupported/)
  await assert.rejects(generateClip({ ...request, start: undefined, end: start }), /requires/)
  assert.throws(() => pushIn({ ...request, width: 5 }), /invalid/)
})
test('a short clip is rejected even if a backend succeeds', async () => {
  const bytes = pushIn({ ...request, frames: 11 })
  await assert.rejects(generateClip(request, { modes: ['image'], render: () => bytes }), /does not match/)
})
