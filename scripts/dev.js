// dev.js

import esbuild from 'esbuild'
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";

const parseRes = parseArgs({
    allowPositionals: true,
    options: {
        format: {
            default: 'esm',
            type: 'string'
        }
    }
})
const {values: {format}, positionals} = parseRes
console.log(format, positionals,'parse')

const require = createRequire(import.meta.url)
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const target = positionals?.length ? positionals[0] : 'vue'
const entry = resolve(__dirname, `../packages/${target}/src/index.ts`)
const outfile = resolve(__dirname, `../packages/${target}/dist/${target}.${format}.js`)
const pkgJson = require(`../packages/${target}/package.json`)

const e = await esbuild.context({
    entryPoints: [entry],
    outfile,
    sourcemap: true,
    platform: format === 'cjs' ? 'node' : 'browser',
    format,
    globalName: pkgJson?.buildOptions.name,
    bundle: true,
})
await e.watch()