// Typechecks Scripting/scripts/Yours against the installed Scripting.app 3.3.0
// bundled TypeScript compiler & official dts/ definitions (scripting.d.ts, global.d.ts).

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import vm from "node:vm"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, "..")
const yoursDir = path.join(repoRoot, "scripts", "Yours")
const kitJs = "/Applications/Scripting.app/Wrapper/Scripting.app/Frameworks/ScriptingKit.framework/scripting-js"
const dtsDir = path.join(kitJs, "dts")

if (!fs.existsSync(path.join(kitJs, "typescript.js")) || !fs.existsSync(dtsDir)) {
  console.error("Scripting.app bundled TypeScript SDK not found at:", kitJs)
  process.exit(1)
}

const sandbox = {
  console,
  process,
  Buffer,
  setTimeout,
  clearTimeout,
  module: { exports: {} },
  exports: {},
}
sandbox.globalThis = sandbox
sandbox.window = sandbox
vm.runInNewContext(fs.readFileSync(path.join(kitJs, "typescript.js"), "utf8"), sandbox)
const ts = sandbox.ts || sandbox.module.exports

const files = new Map()
function addDir(dir, prefix) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name)
    const rel = path.posix.join(prefix, ent.name)
    if (ent.isDirectory()) addDir(full, rel)
    else files.set(rel, fs.readFileSync(full, "utf8"))
  }
}
addDir(dtsDir, "/__dts")
files.set("/node_modules/scripting/index.d.ts", files.get("/__dts/scripting.d.ts"))
// Scripting runtime exposes global fetch() alongside scripting.d.ts
files.set(
  "/__dts/yours-runtime-shims.d.ts",
  "declare function fetch(input: string | URL, init?: Record<string, unknown>): Promise<{ ok: boolean; status: number; json(): Promise<any>; text(): Promise<string>; arrayBuffer(): Promise<ArrayBuffer>; headers: { get(name: string): string | null } }>;\n"
)

const projectFiles = []
function addProject(dir, prefix) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name)
    const rel = path.posix.join(prefix, ent.name)
    if (ent.isDirectory()) addProject(full, rel)
    else if (/\.(ts|tsx)$/.test(ent.name)) {
      files.set(rel, fs.readFileSync(full, "utf8"))
      projectFiles.push(rel)
    }
  }
}
addProject(yoursDir, "/app")

const rootFiles = [
  ...projectFiles,
  "/node_modules/scripting/index.d.ts",
  "/__dts/global.d.ts",
  "/__dts/yours-runtime-shims.d.ts",
  ...[...files.keys()].filter((k) => k.startsWith("/__dts/native/")),
]

const compilerOptions = {
  target: ts.ScriptTarget.ESNext,
  lib: ["lib.esnext.d.ts"],
  allowJs: true,
  skipLibCheck: true,
  esModuleInterop: true,
  resolveJsonModule: true,
  strict: true,
  noFallthroughCasesInSwitch: true,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.React,
  jsxFactory: "createElement",
  jsxFragmentFactory: "Fragment",
  noEmit: true,
}

const host = {
  getSourceFile(fileName, langVer) {
    let content = files.get(fileName)
    if (content === undefined && fileName.startsWith("/lib.")) {
      content = files.get("/__dts" + fileName)
    }
    if (content === undefined && !fileName.startsWith("/")) {
      content = files.get("/__dts/" + fileName)
    }
    return content !== undefined ? ts.createSourceFile(fileName, content, langVer) : undefined
  },
  getDefaultLibFileName: () => "/__dts/lib.esnext.d.ts",
  writeFile: () => {},
  getCurrentDirectory: () => "/app",
  getCanonicalFileName: (f) => f,
  useCaseSensitiveFileNames: () => true,
  getNewLine: () => "\n",
  fileExists: (f) => files.has(f) || files.has("/__dts" + f) || files.has("/__dts/" + f),
  readFile: (f) => files.get(f) ?? files.get("/__dts" + f) ?? files.get("/__dts/" + f),
  directoryExists: () => true,
  getDirectories: () => [],
}

const prog = ts.createProgram(rootFiles, compilerOptions, host)
const diags = ts
  .getPreEmitDiagnostics(prog)
  .filter((d) => d.file && d.file.fileName.startsWith("/app/"))

if (diags.length > 0) {
  for (const d of diags) {
    const { line, character } = d.file.getLineAndCharacterOfPosition(d.start)
    const msg = ts.flattenDiagnosticMessageText(d.messageText, " | ")
    console.error(`${d.file.fileName.replace("/app/", "")}:${line + 1}:${character + 1} TS${d.code}: ${msg}`)
  }
  console.error(`\nTypecheck failed: ${diags.length} error(s)`)
  process.exit(1)
}

console.log(`Typecheck passed: 0 errors (${projectFiles.length} files checked against Scripting 3.3.0 SDK)`)
