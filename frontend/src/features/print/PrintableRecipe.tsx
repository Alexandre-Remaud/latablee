import type { RecipeSheet } from "./recipeSheet"

export default function PrintableRecipe({ sheet }: { sheet: RecipeSheet }) {
  return (
    <article className="hidden print:block text-black text-[11pt] leading-snug">
      <h1 className="font-display text-[22pt] font-bold mb-2">{sheet.title}</h1>
      {sheet.imageUrl && (
        <img
          src={sheet.imageUrl}
          alt=""
          className="w-full h-[60mm] object-cover rounded-lg mb-4"
        />
      )}
      <p className="mb-2">{sheet.description}</p>
      <p className="font-medium mb-5">{sheet.facts.join(" · ")}</p>

      <h2 className="font-display text-[14pt] font-semibold mb-2 break-after-avoid">
        Ingrédients
      </h2>
      <ul className="columns-2 gap-8 mb-5 list-disc pl-5">
        {sheet.ingredients.map((ingredient, i) => (
          <li key={i} className="break-inside-avoid mb-1">
            {ingredient}
          </li>
        ))}
      </ul>

      <h2 className="font-display text-[14pt] font-semibold mb-2 break-after-avoid">
        Étapes
      </h2>
      <ol className="list-decimal pl-6 space-y-3">
        {sheet.steps.map((step, i) => (
          <li key={i} className="break-inside-avoid">
            {step.ingredients && (
              <p className="text-[10pt] font-medium">{step.ingredients}</p>
            )}
            <p>{step.instruction}</p>
            {step.details && <p className="text-[10pt]">{step.details}</p>}
            {step.note && <p className="text-[10pt] italic">{step.note}</p>}
          </li>
        ))}
      </ol>
    </article>
  )
}
