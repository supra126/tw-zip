// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

interface ConditionalTarget {
  types: string
  default: string
}

interface ExportEntry {
  import: ConditionalTarget
  require: ConditionalTarget
}

const pkg = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { exports: Record<string, ExportEntry> }

const entries = Object.entries(pkg.exports)

// CJS 使用者（moduleResolution node16/nodenext）需要 require 條件指向 .d.cts，
// 否則 TypeScript 會把 .d.ts 當成 ESM 型別而回報 TS1479。
describe('package.json exports', () => {
  it('有定義 exports', () => {
    expect(entries.length).toBeGreaterThan(0)
  })

  it.each(entries)('%s：import 與 require 各自帶 types', (_subpath, entry) => {
    expect(Object.keys(entry).sort()).toEqual(['import', 'require'])
    expect(Object.keys(entry.import)).toEqual(['types', 'default'])
    expect(Object.keys(entry.require)).toEqual(['types', 'default'])
  })

  it.each(entries)('%s：import 指向 .d.ts + .js', (_subpath, entry) => {
    expect(entry.import.types).toMatch(/^\.\/dist\/.+\.d\.ts$/)
    expect(entry.import.default).toMatch(/^\.\/dist\/.+\.js$/)
    expect(entry.import.types.replace(/\.d\.ts$/, '')).toBe(entry.import.default.replace(/\.js$/, ''))
  })

  it.each(entries)('%s：require 指向 .d.cts + .cjs', (_subpath, entry) => {
    expect(entry.require.types).toMatch(/^\.\/dist\/.+\.d\.cts$/)
    expect(entry.require.default).toMatch(/^\.\/dist\/.+\.cjs$/)
    expect(entry.require.types.replace(/\.d\.cts$/, '')).toBe(entry.require.default.replace(/\.cjs$/, ''))
  })

  it.each(entries)('%s：import 與 require 指向同一個入口', (_subpath, entry) => {
    expect(entry.import.default.replace(/\.js$/, '')).toBe(entry.require.default.replace(/\.cjs$/, ''))
  })
})
