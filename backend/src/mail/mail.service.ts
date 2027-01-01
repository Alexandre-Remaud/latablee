import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  ServiceUnavailableException
} from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { createTransport } from "nodemailer"

const HOUR_MS = 60 * 60 * 1000
const MAX_PER_ADDRESS = 3
// The mailbox is shared with another site: it must not be blocked for sending too much.
// New accounts have their own share, so that they cannot use up the one of the members.
const MAX_IN_ALL = { signup: 40, member: 20 }

export type MailShare = keyof typeof MAX_IN_ALL

const newHour = (start: number) => ({
  start,
  totals: { signup: 0, member: 0 },
  byAddress: new Map<string, number>()
})

interface Mail {
  to: string
  subject: string
  paragraphs: string[]
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name)
  private hour = newHour(0)

  constructor(private readonly config: ConfigService) {}

  private isConfigured(): boolean {
    return ["SMTP_HOST", "MAIL_ADDRESS", "MAIL_PASSWORD"].every((name) =>
      this.config.get<string>(name)
    )
  }

  /** Without a mailbox, the emails are written in the console, except in production. */
  isAvailable(): boolean {
    return this.isConfigured() || process.env.NODE_ENV !== "production"
  }

  assertAvailable(): void {
    if (!this.isAvailable()) {
      throw new ServiceUnavailableException(
        "L'envoi d'emails n'est pas disponible pour le moment"
      )
    }
  }

  /** Tells nothing about an address, so its error can be shown to anyone. */
  assertShareLeft(share: MailShare): void {
    if (Date.now() - this.hour.start >= HOUR_MS) this.hour = newHour(Date.now())
    if (this.hour.totals[share] >= MAX_IN_ALL[share]) this.refuse()
  }

  /** To be called before each email that a visitor asks for. */
  claim(address: string, share: MailShare): void {
    this.assertShareLeft(share)
    const count = this.hour.byAddress.get(address) ?? 0
    if (count >= MAX_PER_ADDRESS) this.refuse()
    this.hour.totals[share]++
    this.hour.byAddress.set(address, count + 1)
  }

  private refuse(): never {
    throw new HttpException(
      "Trop d'emails demandés, réessayez dans une heure",
      HttpStatus.TOO_MANY_REQUESTS
    )
  }

  getPageUrl(path: string, token: string): string {
    const url = new URL(
      path,
      this.config.get<string>("FRONTEND_URL", "http://localhost:5173")
    )
    url.searchParams.set("token", token)
    return url.href
  }

  async send({ to, subject, paragraphs }: Mail): Promise<void> {
    const text = paragraphs.join("\n\n")
    if (!this.isConfigured()) {
      this.assertAvailable()
      this.logger.log(`Email to ${to}: ${subject}\n\n${text}`)
      return
    }

    const address = this.config.getOrThrow<string>("MAIL_ADDRESS")
    try {
      await createTransport({
        host: this.config.get<string>("SMTP_HOST"),
        port: this.config.get<number>("SMTP_PORT", 465),
        secure: true,
        auth: {
          user: address,
          pass: this.config.get<string>("MAIL_PASSWORD")
        },
        connectionTimeout: 5_000,
        greetingTimeout: 5_000,
        socketTimeout: 8_000
      }).sendMail({ from: { name: "La tablée", address }, to, subject, text })
    } catch (error) {
      this.logger.error(
        `Email not sent: ${error instanceof Error ? error.message : "unknown error"}`
      )
      throw new ServiceUnavailableException(
        "L'email n'a pas pu être envoyé, réessayez plus tard"
      )
    }
  }
}
