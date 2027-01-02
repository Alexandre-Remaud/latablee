import type { INestApplication } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { Test } from "@nestjs/testing"
import type { NextFunction, Request, Response } from "express"
import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
import sharp from "sharp"
import request from "supertest"
import { RecipePhotosModule } from "./recipe-photos.module"
import { MODELS, RecipePhotosService } from "./recipe-photos.service"

const OWNER = "owner@example.com"
const ANSWER = {
  title: "Soupe",
  description: "Une soupe.",
  category: "starter",
  difficulty: "easy",
  servings: 4,
  prepTime: null,
  ingredients: [{ name: "Poireau", quantity: 2, unit: "pcs" }],
  steps: [],
  tags: [],
  toCheck: []
}

interface Call {
  model: string
  fallbacks?: string
  messages: { content: { type: string; source?: { data: string } }[] }[]
}

// The real client talks to a fake API, so that the request and the answer are both checked
describe("Recipe photos", () => {
  const settings: Record<string, string> = {}
  let app: INestApplication
  let api: Server
  let calls: Call[]
  let reply: { status: number; body: unknown }
  let email: string
  let photo: Buffer

  const answer = (content: unknown, stop_reason = "end_turn") => ({
    status: 200,
    body: {
      id: "msg_1",
      type: "message",
      role: "assistant",
      model: "claude-sonnet-5-6",
      content: [{ type: "text", text: JSON.stringify(content) }],
      stop_reason,
      usage: { input_tokens: 1, output_tokens: 1 }
    }
  })
  const http = () => request(app.getHttpServer() as Server)
  const send = () =>
    http().post("/recipe-photos/read").attach("files", photo, "page.jpg")

  beforeAll(async () => {
    photo = await sharp({
      create: { width: 3000, height: 1500, channels: 3, background: "white" }
    })
      .jpeg()
      .withExif({ IFD0: { Copyright: "me" } })
      .toBuffer()

    api = createServer((req, res) => {
      const chunks: Buffer[] = []
      req.on("data", (chunk: Buffer) => chunks.push(chunk))
      req.on("end", () => {
        calls.push(JSON.parse(Buffer.concat(chunks).toString()) as Call)
        res.writeHead(reply.status, { "content-type": "application/json" })
        res.end(JSON.stringify(reply.body))
      })
    }).listen(0)
    process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${(api.address() as AddressInfo).port}`

    const module = await Test.createTestingModule({
      imports: [RecipePhotosModule]
    })
      .useMocker((token) =>
        token === ConfigService
          ? {
              get: (name: string) => settings[name],
              getOrThrow: (name: string) => settings[name]
            }
          : undefined
      )
      .compile()
    app = module.createNestApplication({ logger: false })
    app.use((req: Request, _res: Response, next: NextFunction) => {
      req.user = { email }
      next()
    })
    await app.init()
  })

  afterAll(async () => {
    delete process.env.ANTHROPIC_BASE_URL
    await app.close()
    api.close()
  })

  beforeEach(() => {
    calls = []
    email = OWNER
    reply = answer(ANSWER)
    settings.ANTHROPIC_API_KEY = "sk-ant-test"
    settings.RECIPE_PHOTOS_EMAIL = "Owner@example.com"
  })

  it("should read a reduced photo, without its metadata", async () => {
    const response = await send().expect(200)

    expect(response.body).toMatchObject({ title: "Soupe", servings: 4 })
    expect(calls).toHaveLength(1)
    const data = calls[0].messages[0].content[0].source!.data
    const sent = await sharp(Buffer.from(data, "base64")).metadata()
    expect([sent.width, sent.height]).toEqual([2576, 1288])
    expect(sent.exif).toBeUndefined()
  })

  it("should refuse every other account, without calling the AI", async () => {
    email = "admin@example.com"

    await http().get("/recipe-photos").expect({ isAvailable: false })
    await send().expect(403)
    expect(calls).toHaveLength(0)
  })

  it.each([
    ["ANTHROPIC_API_KEY", ""],
    ["ANTHROPIC_API_KEY", "non"],
    ["RECIPE_PHOTOS_EMAIL", ""]
  ])("should be off when %s is '%s'", async (name, value) => {
    await http().get("/recipe-photos").expect({ isAvailable: true })
    settings[name] = value

    await http().get("/recipe-photos").expect({ isAvailable: false })
    await send().expect(403)
  })

  it("should refuse a request without a photo", async () => {
    await http().post("/recipe-photos/read").expect(400)
  })

  it("should let the same photo be read by each model", async () => {
    const service = app.get(RecipePhotosService)
    for (const model of MODELS) await service.readWith(model, [photo])

    expect(calls.map(({ model, fallbacks }) => [model, fallbacks])).toEqual([
      ["claude-opus-5-6", "default"],
      ["claude-sonnet-5-6", "default"],
      ["claude-haiku-5-5", undefined]
    ])
  })

  it("should say when the photo shows no recipe", async () => {
    reply = answer({ ...ANSWER, title: "", ingredients: [] })

    await send().expect(422)
  })

  it("should not use an answer that is not complete", async () => {
    reply = answer(ANSWER, "refusal")

    await send().expect(503)
  })

  it("should point to the console when the credit is used up", async () => {
    reply = {
      status: 400,
      body: {
        type: "error",
        error: {
          type: "invalid_request_error",
          message: "Your credit balance is too low"
        }
      }
    }

    const response = await send().expect(503)
    expect(response.text).toContain("crédit")
  })
})
