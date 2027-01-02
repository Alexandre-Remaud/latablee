import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnprocessableEntityException
} from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import Anthropic from "@anthropic-ai/sdk"
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod"
import { preparePhotoToRead } from "../upload/storage/resize-image"
import { INSTRUCTIONS, photoRecipeSchema, toFormValues } from "./photo-recipe"

// The models that `compare-models.ts` can try on the same photos
export const MODELS = [
  "claude-opus-5-6",
  "claude-sonnet-5-6",
  "claude-haiku-5-5"
] as const
type Model = (typeof MODELS)[number]
// The cheapest one that read every quantity right on 10 recipes, half of them handwritten
const MODEL: Model = "claude-sonnet-5-6"
const TIMEOUT_MS = 150_000

@Injectable()
export class RecipePhotosService {
  private readonly logger = new Logger(RecipePhotosService.name)

  constructor(private readonly config: ConfigService) {}

  /** Each photo is paid by the owner of the site: nobody else can have one read, not even an admin. */
  isAvailableTo(email: string | undefined): boolean {
    const owner = this.config.get<string>("RECIPE_PHOTOS_EMAIL")
    return (
      Boolean(email && owner) &&
      email?.toLowerCase() === owner?.trim().toLowerCase() &&
      // `site add` wants a value: any other word than a key leaves the feature off
      Boolean(this.config.get<string>("ANTHROPIC_API_KEY")?.startsWith("sk-"))
    )
  }

  async read(photos: Buffer[]) {
    const { recipe } = await this.readWith(MODEL, photos)
    if (!recipe) {
      throw new UnprocessableEntityException(
        "Aucune recette n'a été trouvée sur la photo"
      )
    }
    return recipe
  }

  async readWith(model: Model, photos: Buffer[]) {
    const images: Anthropic.Beta.BetaImageBlockParam[] = []
    for (const photo of photos) {
      const data = (await preparePhotoToRead(photo)).toString("base64")
      images.push({
        type: "image",
        source: { type: "base64", media_type: "image/jpeg", data }
      })
    }

    const { answer, usage } = await this.ask(model, images)
    return { recipe: toFormValues(answer), usage }
  }

  private async ask(
    model: Model,
    images: Anthropic.Beta.BetaImageBlockParam[]
  ) {
    const client = new Anthropic({
      apiKey: this.config.getOrThrow<string>("ANTHROPIC_API_KEY"),
      timeout: TIMEOUT_MS,
      maxRetries: 1
    })
    try {
      const { parsed_output, stop_reason, usage } =
        await client.beta.messages.parse({
          model,
          max_tokens: 16_000,
          // Another model answers when this one wrongly refuses a photo. Haiku has none.
          ...(model !== "claude-haiku-5-5" && {
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default" as const
          }),
          system: INSTRUCTIONS,
          messages: [
            {
              role: "user",
              content: [
                ...images,
                { type: "text", text: "Recopie cette recette." }
              ]
            }
          ],
          output_config: {
            effort: "medium",
            format: betaZodOutputFormat(photoRecipeSchema)
          }
        })
      // To know what a photo costs
      this.logger.log(
        `${images.length} photo(s) read by ${model}: ${usage.input_tokens} input and ${usage.output_tokens} output tokens`
      )
      if (stop_reason === "end_turn" && parsed_output) {
        return { answer: parsed_output, usage }
      }
      this.logger.error(`No usable answer: ${stop_reason}`)
    } catch (error) {
      this.logger.error(
        `Photo not read: ${error instanceof Error ? error.message : "unknown error"}`
      )
      if (
        error instanceof Anthropic.AuthenticationError ||
        error instanceof Anthropic.PermissionDeniedError ||
        error instanceof Anthropic.BadRequestError
      ) {
        throw new ServiceUnavailableException(
          "L'IA a refusé la demande : vérifiez la clé et le crédit dans la console Claude"
        )
      }
    }
    throw new ServiceUnavailableException(
      "L'IA n'a pas pu lire la photo, réessayez dans un instant"
    )
  }
}
