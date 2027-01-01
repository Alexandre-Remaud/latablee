import { ConfigService } from "@nestjs/config"
import { createTransport } from "nodemailer"
import { MailService } from "./mail.service"

jest.mock("nodemailer", () => ({ createTransport: jest.fn() }))

const MAILBOX = {
  SMTP_HOST: "smtp.example.com",
  MAIL_ADDRESS: "contact@example.com",
  MAIL_PASSWORD: "secret"
}
const MAIL = {
  to: "a@example.com",
  subject: "Sujet",
  paragraphs: ["Un", "Deux"]
}

describe("MailService", () => {
  const sendMail = jest.fn()
  const create = (env: Record<string, string> = {}) =>
    new MailService(new ConfigService(env))

  beforeEach(() => {
    jest.clearAllMocks()
    ;(createTransport as jest.Mock).mockReturnValue({ sendMail })
  })

  afterEach(() => {
    process.env.NODE_ENV = "test"
    jest.useRealTimers()
  })

  it("should send over TLS from the mailbox", async () => {
    await create(MAILBOX).send(MAIL)

    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: "smtp.example.com",
        port: 465,
        secure: true,
        auth: { user: "contact@example.com", pass: "secret" }
      })
    )
    expect(sendMail).toHaveBeenCalledWith({
      from: { name: "La tablée", address: "contact@example.com" },
      to: "a@example.com",
      subject: "Sujet",
      text: "Un\n\nDeux"
    })
  })

  it("should answer 503 when the server refuses the email", async () => {
    sendMail.mockRejectedValueOnce(new Error("refused"))

    await expect(create(MAILBOX).send(MAIL)).rejects.toMatchObject({
      status: 503
    })
  })

  it("should be off in production without a complete mailbox", async () => {
    process.env.NODE_ENV = "production"
    const service = create({ ...MAILBOX, MAIL_PASSWORD: "" })

    expect(service.isAvailable()).toBe(false)
    await expect(service.send(MAIL)).rejects.toMatchObject({ status: 503 })
    expect(create(MAILBOX).isAvailable()).toBe(true)
  })

  it("should limit the emails of one address, for an hour", () => {
    jest.useFakeTimers()
    const service = create()
    for (let i = 0; i < 3; i++) service.claim("a@example.com", "member")

    expect(() => service.claim("a@example.com", "member")).toThrow(
      "Trop d'emails"
    )
    expect(() => service.claim("b@example.com", "member")).not.toThrow()
    jest.advanceTimersByTime(60 * 60 * 1000)
    expect(() => service.claim("a@example.com", "member")).not.toThrow()
  })

  it("should keep a share of the emails for the members", () => {
    const service = create()
    for (let i = 0; i < 40; i++) service.claim(`${i}@example.com`, "signup")

    expect(() => service.claim("new@example.com", "signup")).toThrow(
      "Trop d'emails"
    )
    expect(() => service.assertShareLeft("signup")).toThrow("Trop d'emails")
    expect(() => service.claim("member@example.com", "member")).not.toThrow()
  })

  it("should link to the page of the site", () => {
    expect(
      create({ FRONTEND_URL: "https://site.fr" }).getPageUrl("/page", "a+b")
    ).toBe("https://site.fr/page?token=a%2Bb")
  })
})
