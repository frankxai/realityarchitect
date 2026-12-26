import files from './files.generated.mjs'

// Workers has no project folder. wrangler.jsonc points `node:fs` here, and the few files the MCP endpoint reads
// (scripts/build-cloudflare.mjs lists them) are part of the bundle.
const contents = files
const local = (path: string) => path.slice(process.cwd() === '/' ? 1 : process.cwd().length + 1)

function readFileSync(path: string): string {
  const text = contents[local(path)]
  if (text === undefined) throw Object.assign(new Error('ENOENT: not part of the Cloudflare build'), { code: 'ENOENT' })
  return text
}

function readdirSync(path: string) {
  const prefix = `${local(path)}/`
  const below = Object.keys(contents).filter((name) => name.startsWith(prefix)).map((name) => name.slice(prefix.length).split('/'))
  return [...new Map(below.map(([name, ...rest]) => [name, { name, isDirectory: () => rest.length > 0 }])).values()]
}

export default { readFileSync, readdirSync }
