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
// The mailbox is shared with another site: it must not be blocked for sending too much
const MAX_IN_ALL = 60

interface Mail {
  to: string
  subject: string
  paragraphs: string[]
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name)
  private hour = { start: 0, total: 0, byAddress: new Map<string, number>() }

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

  /** To be called before each email that a visitor asks for. */
  claim(address: string): void {
    if (Date.now() - this.hour.start >= HOUR_MS) {
      this.hour = { start: Date.now(), total: 0, byAddress: new Map() }
    }
    const count = this.hour.byAddress.get(address) ?? 0
    if (count >= MAX_PER_ADDRESS || this.hour.total >= MAX_IN_ALL) {
      throw new HttpException(
        "Trop d'emails demandés, réessayez dans une heure",
        HttpStatus.TOO_MANY_REQUESTS
      )
    }
    this.hour.total++
    this.hour.byAddress.set(address, count + 1)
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
