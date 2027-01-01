import { Test } from "@nestjs/testing"
import { getModelToken } from "@nestjs/mongoose"
import { Types } from "mongoose"
import { createHash } from "node:crypto"
import * as bcrypt from "bcrypt"
import { MailService } from "../mail/mail.service"
import { User, type UserDocument } from "../users/entities/user.entity"
import { AccountLinksService } from "./account-links.service"
import {
  AccountLink,
  AccountLinkSchema,
  LinkPurpose
} from "./entities/account-link.entity"
import { RefreshToken } from "./entities/refresh-token.entity"

jest.mock("bcrypt")

const EMAIL = "carole@example.com"
const HOUR_MS = 60 * 60 * 1000
const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex")

describe("AccountLinksService", () => {
  let service: AccountLinksService
  let user: {
    _id: Types.ObjectId
    email: string
    password: string
    emailVerified?: boolean
    save: jest.Mock
  }
  const links = {
    create: jest.fn(),
    deleteMany: jest.fn(),
    findOneAndDelete: jest.fn()
  }
  const users = { findOne: jest.fn(), findById: jest.fn() }
  const sessions = { deleteMany: jest.fn() }
  const mail = { claim: jest.fn(), getPageUrl: jest.fn(), send: jest.fn() }

  const createdLink = () =>
    (
      links.create.mock.calls as [
        [{ tokenHash: string; purpose: string; email: string; expiresAt: Date }]
      ]
    )[0][0]

  beforeEach(async () => {
    jest.resetAllMocks()
    user = {
      _id: new Types.ObjectId(),
      email: EMAIL,
      password: "old",
      emailVerified: false,
      save: jest.fn()
    }
    users.findById.mockResolvedValue(user)
    const module = await Test.createTestingModule({
      providers: [
        AccountLinksService,
        { provide: getModelToken(AccountLink.name), useValue: links },
        { provide: getModelToken(User.name), useValue: users },
        { provide: getModelToken(RefreshToken.name), useValue: sessions },
        { provide: MailService, useValue: mail }
      ]
    }).compile()
    service = module.get(AccountLinksService)
  })

  it("should send a reset link for one hour, and only store its hash", async () => {
    users.findOne.mockResolvedValue(user)

    await service.sendPasswordReset(EMAIL)

    const [path, token] = mail.getPageUrl.mock.calls[0] as [string, string]
    const link = createdLink()
    expect(path).toBe("/reset-password")
    expect(link.tokenHash).toBe(sha256(token))
    expect(link.purpose).toBe(LinkPurpose.RESET_PASSWORD)
    expect(link.expiresAt.getTime() - Date.now()).toBeLessThanOrEqual(HOUR_MS)
    expect(links.deleteMany).toHaveBeenCalledWith({
      userId: user._id,
      purpose: LinkPurpose.RESET_PASSWORD
    })
    expect(mail.send).toHaveBeenCalledWith(
      expect.objectContaining({ to: EMAIL })
    )
  })

  it("should find the links of a user from an id given as a string", () => {
    expect(AccountLinkSchema.path("userId").instance).toBe("ObjectId")
  })

  it("should send nothing to an unknown address", async () => {
    users.findOne.mockResolvedValue(null)

    await service.sendPasswordReset(EMAIL)
    await service.resendConfirmation(EMAIL)

    expect(mail.send).not.toHaveBeenCalled()
  })

  it("should send nothing above the limit", async () => {
    users.findOne.mockResolvedValue(user)
    mail.claim.mockImplementation(() => {
      throw new Error("limit")
    })

    await expect(service.sendPasswordReset(EMAIL)).rejects.toThrow("limit")
    expect(links.create).not.toHaveBeenCalled()
    expect(mail.send).not.toHaveBeenCalled()
  })

  it("should change the password, close the sessions and cancel the links", async () => {
    links.findOneAndDelete.mockResolvedValue({ userId: user._id, email: EMAIL })
    ;(bcrypt.hash as jest.Mock).mockResolvedValue("new")

    await service.resetPassword("token", "Password1")

    expect(links.findOneAndDelete).toHaveBeenCalledWith({
      tokenHash: sha256("token"),
      purpose: LinkPurpose.RESET_PASSWORD,
      expiresAt: { $gt: expect.any(Date) as Date }
    })
    expect(user).toMatchObject({ password: "new", emailVerified: true })
    expect(user.save).toHaveBeenCalled()
    expect(sessions.deleteMany).toHaveBeenCalledWith({
      userId: user._id.toString()
    })
    expect(links.deleteMany).toHaveBeenCalledWith({
      userId: user._id.toString()
    })
  })

  it("should refuse an unknown, expired or used link", async () => {
    links.findOneAndDelete.mockResolvedValue(null)

    await expect(service.resetPassword("t", "Password1")).rejects.toMatchObject(
      { status: 400 }
    )
    await expect(service.confirmEmail("t")).rejects.toMatchObject({
      status: 400
    })
    expect(user.save).not.toHaveBeenCalled()
  })

  it("should confirm the address of a new account", async () => {
    links.findOneAndDelete.mockResolvedValue({ userId: user._id, email: EMAIL })

    await service.confirmEmail("token")

    expect(user.emailVerified).toBe(true)
    expect(user.save).toHaveBeenCalled()
  })

  it("should take a new address once confirmed, and cancel the older links", async () => {
    const email = "nouvelle@example.com"
    await service.sendConfirmation(user as unknown as UserDocument, email)
    expect(createdLink().email).toBe(email)
    expect(user.email).toBe(EMAIL)

    links.findOneAndDelete.mockResolvedValue({ userId: user._id, email })
    await service.confirmEmail("token")

    expect(user.email).toBe(email)
    expect(links.deleteMany).toHaveBeenLastCalledWith({
      userId: user._id.toString()
    })
  })
})
