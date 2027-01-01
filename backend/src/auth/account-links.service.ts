import { BadRequestException, Injectable } from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import * as bcrypt from "bcrypt"
import { createHash, randomBytes } from "node:crypto"
import { MailService } from "../mail/mail.service"
import { User, UserDocument } from "../users/entities/user.entity"
import {
  AccountLink,
  AccountLinkDocument,
  LinkPurpose
} from "./entities/account-link.entity"
import {
  RefreshToken,
  RefreshTokenDocument
} from "./entities/refresh-token.entity"

const HOUR_MS = 60 * 60 * 1000
const LIFETIME_MS = {
  [LinkPurpose.CONFIRM_EMAIL]: 24 * HOUR_MS,
  [LinkPurpose.RESET_PASSWORD]: HOUR_MS
}

const hash = (token: string) => createHash("sha256").update(token).digest("hex")

@Injectable()
export class AccountLinksService {
  constructor(
    @InjectModel(AccountLink.name)
    private linkModel: Model<AccountLinkDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(RefreshToken.name)
    private refreshTokenModel: Model<RefreshTokenDocument>,
    private mail: MailService
  ) {}

  private async create(
    user: UserDocument,
    purpose: LinkPurpose,
    email: string
  ): Promise<string> {
    const token = randomBytes(32).toString("base64url")
    await this.linkModel.deleteMany({ userId: user._id, purpose })
    await this.linkModel.create({
      userId: user._id,
      purpose,
      email,
      tokenHash: hash(token),
      expiresAt: new Date(Date.now() + LIFETIME_MS[purpose])
    })
    return token
  }

  private async use(token: string, purpose: LinkPurpose) {
    // Deleting it first is what makes it work only once. MongoDB can be late to
    // remove the expired ones.
    const link = await this.linkModel.findOneAndDelete({
      tokenHash: hash(token),
      purpose,
      expiresAt: { $gt: new Date() }
    })
    const user = link && (await this.userModel.findById(link.userId))
    if (!user) {
      throw new BadRequestException("Lien invalide, expiré ou déjà utilisé")
    }
    return { user, email: link.email }
  }

  async revokeAll(userId: string): Promise<void> {
    await this.linkModel.deleteMany({ userId })
  }

  /** Also used for a change of address: the account only takes it once confirmed. */
  async sendConfirmation(user: UserDocument, email: string): Promise<void> {
    const token = await this.create(user, LinkPurpose.CONFIRM_EMAIL, email)
    await this.mail.send({
      to: email,
      subject: "Confirmez votre adresse pour La tablée",
      paragraphs: [
        "Bonjour,",
        "Pour confirmer votre adresse sur La tablée, ouvrez ce lien dans les 24 heures :",
        this.mail.getPageUrl("/confirm-email", token),
        "Si vous n'avez rien demandé, n'ouvrez pas ce lien et ignorez cet email."
      ]
    })
  }

  /** Stays silent when there is nothing to confirm: only the owner should know. */
  async resendConfirmation(email: string): Promise<void> {
    const user = await this.userModel.findOne({
      email: { $eq: email },
      emailVerified: false
    })
    if (!user) return
    this.mail.claim(email, "signup")
    await this.sendConfirmation(user, email)
  }

  async confirmEmail(token: string): Promise<void> {
    const { user, email } = await this.use(token, LinkPurpose.CONFIRM_EMAIL)
    const hasChanged = user.email !== email
    user.email = email
    user.emailVerified = true
    await user.save()
    // A reset link may be waiting in the former mailbox
    if (hasChanged) await this.revokeAll(user._id.toString())
  }

  /** Stays silent when no account has this address. */
  async sendPasswordReset(email: string): Promise<void> {
    const user = await this.userModel.findOne({ email: { $eq: email } })
    if (!user) return
    this.mail.claim(email, "member")
    const token = await this.create(user, LinkPurpose.RESET_PASSWORD, email)
    await this.mail.send({
      to: email,
      subject: "Nouveau mot de passe pour La tablée",
      paragraphs: [
        "Bonjour,",
        "Pour choisir un nouveau mot de passe, ouvrez ce lien dans l'heure :",
        this.mail.getPageUrl("/reset-password", token),
        "Si vous n'avez rien demandé, ignorez cet email : votre mot de passe ne change pas."
      ]
    })
  }

  async resetPassword(token: string, password: string): Promise<void> {
    const { user } = await this.use(token, LinkPurpose.RESET_PASSWORD)
    user.password = await bcrypt.hash(password, 10)
    // The link came by email, so the address is confirmed as well
    user.emailVerified = true
    await user.save()
    // Someone else may know the former password
    const userId = user._id.toString()
    // They are stored with the id as a string, see AuthService
    await this.refreshTokenModel.deleteMany({ userId })
    await this.revokeAll(userId)
  }
}
