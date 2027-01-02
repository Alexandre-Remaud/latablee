import { jsPDF } from "jspdf"
import type { RecipeSheet } from "./recipeSheet"

export type PdfImage = { data: string; width: number; height: number }

const PAGE = { width: 210, height: 297, margin: 18 }
const CONTENT_WIDTH = PAGE.width - 2 * PAGE.margin
const BOTTOM = PAGE.height - PAGE.margin
const MAX_IMAGE_HEIGHT = 75
const COLUMN_GAP = 8
const MM_PER_POINT = 0.3528
const LINE_HEIGHT = 1.35

type TextStyle = {
  size: number
  font?: "helvetica" | "times"
  weight?: "normal" | "bold" | "italic"
  color?: [number, number, number]
}

const BODY: TextStyle = { size: 11 }
const DETAIL: TextStyle = { size: 9.5, color: [110, 110, 110] }
const HEADING: TextStyle = {
  size: 15,
  font: "times",
  weight: "bold",
  color: [167, 87, 40]
}

// The built-in PDF fonts only cover the Windows-1252 characters
export function toPdfText(text: string) {
  return text
    .normalize("NFC")
    .replace(/[\u00A0\u2000-\u200A\u202F]/g, " ")
    .replace(/[^\n\x20-\x7E\u00A1-\u00FF€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/g, "")
}

export function getPdfFileName(title: string) {
  const slug = title
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  return slug ? `recette-${slug}.pdf` : "recette.pdf"
}

export function buildRecipePdf(sheet: RecipeSheet, image?: PdfImage) {
  const doc = new jsPDF({ unit: "mm", format: "a4" })
  doc.setProperties({ title: sheet.title })
  let y = PAGE.margin

  function applyStyle({
    size,
    font = "helvetica",
    weight = "normal",
    color = [40, 40, 40]
  }: TextStyle) {
    doc.setFont(font, weight)
    doc.setFontSize(size)
    doc.setTextColor(...color)
    return size * MM_PER_POINT * LINE_HEIGHT
  }

  function wrap(text: string, style: TextStyle, width: number): string[] {
    applyStyle(style)
    return doc.splitTextToSize(toPdfText(text), width) as string[]
  }

  function drawLines(
    lines: string[],
    style: TextStyle,
    x: number,
    top: number
  ) {
    const lineHeight = applyStyle(style)
    lines.forEach((line, i) => {
      doc.text(line, x, top + i * lineHeight, { baseline: "top" })
    })
    return top + lines.length * lineHeight
  }

  function getHeight(lines: string[], style: TextStyle) {
    return lines.length * style.size * MM_PER_POINT * LINE_HEIGHT
  }

  function ensureSpace(height: number) {
    if (y + height > BOTTOM && y > PAGE.margin) {
      doc.addPage()
      y = PAGE.margin
    }
  }

  function writeParagraph(text: string, style: TextStyle, spacing: number) {
    for (const line of wrap(text, style, CONTENT_WIDTH)) {
      ensureSpace(getHeight([line], style))
      y = drawLines([line], style, PAGE.margin, y)
    }
    y += spacing
  }

  function writeHeading(text: string) {
    // Keep the heading with the first lines that follow it
    ensureSpace(30)
    y = drawLines([text], HEADING, PAGE.margin, y) + 2
  }

  function writeIngredients() {
    const width = (CONTENT_WIDTH - COLUMN_GAP) / 2
    for (let i = 0; i < sheet.ingredients.length; i += 2) {
      const row = sheet.ingredients
        .slice(i, i + 2)
        .map((ingredient) => wrap(`• ${ingredient}`, BODY, width))
      const height = Math.max(...row.map((lines) => getHeight(lines, BODY)))
      ensureSpace(height)
      row.forEach((lines, column) => {
        drawLines(lines, BODY, PAGE.margin + column * (width + COLUMN_GAP), y)
      })
      y += height + 1
    }
    y += 5
  }

  function writeStep(step: RecipeSheet["steps"][number], index: number) {
    const indent = 9
    const width = CONTENT_WIDTH - indent
    const note: TextStyle = { ...DETAIL, weight: "italic" }
    const amounts: TextStyle = { ...DETAIL, weight: "bold" }
    const blocks: [string[], TextStyle][] = []
    if (step.ingredients)
      blocks.push([wrap(step.ingredients, amounts, width), amounts])
    blocks.push([wrap(step.instruction, BODY, width), BODY])
    if (step.details) blocks.push([wrap(step.details, DETAIL, width), DETAIL])
    if (step.note) blocks.push([wrap(step.note, note, width), note])

    const height = blocks.reduce(
      (total, [lines, style]) => total + getHeight(lines, style),
      0
    )
    ensureSpace(Math.min(height, BOTTOM - PAGE.margin))
    drawLines(
      [`${index + 1}.`],
      { ...BODY, weight: "bold", color: HEADING.color },
      PAGE.margin,
      y
    )
    for (const [lines, style] of blocks) {
      for (const line of lines) {
        ensureSpace(getHeight([line], style))
        y = drawLines([line], style, PAGE.margin + indent, y)
      }
    }
    y += 4
  }

  writeParagraph(sheet.title, { ...HEADING, size: 24, color: [40, 40, 40] }, 3)
  if (image) {
    const scale = Math.min(
      CONTENT_WIDTH / image.width,
      MAX_IMAGE_HEIGHT / image.height
    )
    const width = image.width * scale
    const height = image.height * scale
    doc.addImage(image.data, "JPEG", PAGE.margin, y, width, height)
    y += height + 6
  }
  writeParagraph(sheet.description, BODY, 2)
  writeParagraph(sheet.facts.join("  ·  "), { ...BODY, weight: "bold" }, 7)
  writeHeading("Ingrédients")
  writeIngredients()
  writeHeading("Étapes")
  sheet.steps.forEach(writeStep)

  return doc
}
