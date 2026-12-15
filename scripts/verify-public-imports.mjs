/** Smoke-build real public APIs in a disposable consumer with the packed package installed.
 * node scripts/verify-public-imports.mjs /disposable/consumer /output/results.json
 */
import { build } from 'vite'
import { writeFileSync, unlinkSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
assert(process.argv[2] && process.argv[3], 'Pass disposable consumer root and output JSON path')
const root = resolve(process.argv[2])
const out = resolve(process.argv[3])
const results = []
for (const [label, source] of Object.entries({
  button: "export { Button } from '@teaspoonlabs/protocol-apds'",
  composition: "export { Grid, Text } from '@teaspoonlabs/protocol-apds/composition'",
  rootComposition: "export { Grid, Text } from '@teaspoonlabs/protocol-apds'",
})) {
  const entry = resolve(root, `.apds-smoke-${label}.ts`)
  writeFileSync(entry, source, { flag: 'wx' })
  try {
    const result = await build({ root, configFile: false, logLevel: 'error', build: { write: false, minify: 'esbuild', lib: { entry, formats: ['es'] }, rollupOptions: { external: ['react', 'react/jsx-runtime', 'react-dom'] } } })
    const output = result.output ?? result[0].output
    const chunks = output.filter(item => item.type === 'chunk')
    const modules = chunks.flatMap(item => Object.keys(item.modules))
    const heavy = modules.filter(id => /node_modules\/(echarts|zod|react-hook-form|@daypicker|@tanstack|cmdk)/.test(id))
    assert.deepEqual(heavy, [], 'Atomic imports must not retain heavy modules')
    const code = chunks.map(item => item.code).join('\n')
    results.push({ label, bytes: Buffer.byteLength(code), gzip: gzipSync(code).length, chunks: chunks.length, heavyModules: heavy })
  } finally { unlinkSync(entry) }
}
assert.equal(results[1].bytes, results[2].bytes, 'Root and focused composition entries should tree-shake identically')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify(results, null, 2))
console.log(JSON.stringify(results, null, 2))
