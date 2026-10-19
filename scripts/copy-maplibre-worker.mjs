import { copyFileSync, mkdirSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const workerSource = resolve(
  projectRoot,
  "node_modules",
  "maplibre-gl",
  "dist",
  "maplibre-gl-worker.mjs"
)
const workerDestination = resolve(projectRoot, "public", "maplibre-gl-worker.mjs")

mkdirSync(dirname(workerDestination), { recursive: true })
copyFileSync(workerSource, workerDestination)
