// Reads the same photos with each model, to choose one from real recipes. Every run is paid.
// Usage: node dist/recipe-photos/compare-models.js <folder>
// The folder holds one folder of photos per recipe. The answers are written beside the photos.
import { ConfigService } from "@nestjs/config"
import { readdir, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { MODELS, RecipePhotosService } from "./recipe-photos.service"

// Dollars for a million tokens, input then output, on 2027-01-01
const PRICES: Record<(typeof MODELS)[number], [number, number]> = {
  "claude-opus-5-6": [4, 20],
  "claude-sonnet-5-6": [2, 10],
  "claude-haiku-5-5": [0.1, 0.5]
}

async function compare(folder: string) {
  const service = new RecipePhotosService(new ConfigService())
  const entries = await readdir(folder, { withFileTypes: true })
  for (const { name } of entries.filter((entry) => entry.isDirectory())) {
    const files = (await readdir(join(folder, name))).sort()
    const photos = await Promise.all(
      files
        .filter((file) => /\.(jpe?g|png|webp)$/i.test(file))
        .map((file) => readFile(join(folder, name, file)))
    )
    if (photos.length === 0) continue

    for (const model of MODELS) {
      const start = Date.now()
      try {
        const { recipe, usage } = await service.readWith(model, photos)
        const [input, output] = PRICES[model]
        const cents =
          (usage.input_tokens * input + usage.output_tokens * output) / 10_000
        const seconds = Math.round((Date.now() - start) / 1000)
        await writeFile(
          join(folder, name, `${model}.json`),
          JSON.stringify({ cents, seconds, recipe }, null, 2)
        )
        console.log(`${name}, ${model}: ${cents.toFixed(2)} cents, ${seconds}s`)
      } catch (error) {
        console.error(`${name}, ${model}: failed`, error)
      }
    }
  }
}

void compare(process.argv[2])
