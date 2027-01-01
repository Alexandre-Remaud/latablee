import { Test, TestingModule } from "@nestjs/testing"
import { getModelToken } from "@nestjs/mongoose"
import { JwtService } from "@nestjs/jwt"
import { ConflictException, UnauthorizedException } from "@nestjs/common"
import * as bcrypt from "bcrypt"
import { createHash } from "node:crypto"
import { AuthService } from "./auth.service"
import { User } from "../users/entities/user.entity"
import { RefreshToken } from "./entities/refresh-token.entity"
import { Types } from "mongoose"
import { Role } from "./role.enum"

jest.mock("bcrypt")

const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex")

describe("AuthService", () => {
  let service: AuthService
  let userModel: Record<string, jest.Mock>
  let refreshTokenModel: Record<string, jest.Mock>
  let jwtService: { sign: jest.Mock; verify: jest.Mock }

  const mockUserId = new Types.ObjectId()
  const mockUser = {
    _id: mockUserId,
    email: "test@example.com",
    name: "Test User",
    password: "hashedPassword",
    role: Role.USER,
    toObject: jest.fn().mockReturnValue({
      _id: mockUserId,
      email: "test@example.com",
      name: "Test User",
      password: "hashedPassword",
      role: Role.USER,
      __v: 0
    })
  }

  beforeEach(async () => {
    userModel = {
      exists: jest.fn().mockReturnValue({ lean: jest.fn() }),
      create: jest.fn(),
      findOne: jest.fn(),
      findById: jest.fn()
    }
    refreshTokenModel = {
      create: jest.fn(),
      deleteMany: jest.fn(),
      findOneAndDelete: jest.fn()
    }
    jwtService = {
      sign: jest.fn().mockReturnValue("mock-token"),
      verify: jest.fn()
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getModelToken(User.name), useValue: userModel },
        {
          provide: getModelToken(RefreshToken.name),
          useValue: refreshTokenModel
        },
        { provide: JwtService, useValue: jwtService }
      ]
    }).compile()

    service = module.get<AuthService>(AuthService)
  })

  describe("register", () => {
    it("should register a new user and return tokens", async () => {
      userModel.exists.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      })
      ;(bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword")
      userModel.create.mockResolvedValue(mockUser)
      refreshTokenModel.deleteMany.mockResolvedValue({})
      refreshTokenModel.create.mockResolvedValue({})

      const result = await service.register({
        email: "Test@Example.com",
        password: "Password1",
        name: "Test User"
      })

      expect(result.user).toBeDefined()
      expect(result.user).not.toHaveProperty("password")
      expect(result.user).not.toHaveProperty("__v")
      expect(result.accessToken).toBe("mock-token")
      expect(result.refreshToken).toBe("mock-token")
      expect(userModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: "test@example.com",
          name: "Test User"
        })
      )
    })

    it("should throw ConflictException if email already exists", async () => {
      userModel.exists.mockReturnValue({
        lean: jest.fn().mockResolvedValue({ _id: "existing" })
      })

      await expect(
        service.register({
          email: "test@example.com",
          password: "Password1",
          name: "Test"
        })
      ).rejects.toThrow(ConflictException)
    })
  })

  describe("login", () => {
    it("should login with valid credentials", async () => {
      userModel.findOne.mockResolvedValue(mockUser)
      ;(bcrypt.compare as jest.Mock).mockResolvedValue(true)
      ;(bcrypt.hash as jest.Mock).mockResolvedValue("hashedRefresh")
      refreshTokenModel.deleteMany.mockResolvedValue({})
      refreshTokenModel.create.mockResolvedValue({})

      const result = await service.login({
        email: "test@example.com",
        password: "Password1"
      })

      expect(result.user).toBeDefined()
      expect(result.accessToken).toBe("mock-token")
      expect(result.refreshToken).toBe("mock-token")
    })

    it("should throw UnauthorizedException if user not found", async () => {
      userModel.findOne.mockResolvedValue(null)

      await expect(
        service.login({ email: "notfound@example.com", password: "Password1" })
      ).rejects.toThrow(UnauthorizedException)
    })

    it("should throw UnauthorizedException if password is wrong", async () => {
      userModel.findOne.mockResolvedValue(mockUser)
      ;(bcrypt.compare as jest.Mock).mockResolvedValue(false)

      await expect(
        service.login({ email: "test@example.com", password: "Wrong1234" })
      ).rejects.toThrow(UnauthorizedException)
    })

    it("should keep the sessions of the other devices", async () => {
      userModel.findOne.mockResolvedValue(mockUser)
      ;(bcrypt.compare as jest.Mock).mockResolvedValue(true)

      await service.login({ email: "test@example.com", password: "Password1" })

      expect(refreshTokenModel.deleteMany).not.toHaveBeenCalled()
    })
  })

  describe("refreshTokens", () => {
    beforeEach(() => {
      jwtService.verify.mockReturnValue({
        sub: mockUserId.toString(),
        type: "refresh"
      })
    })

    it("should consume the stored token and return new tokens", async () => {
      refreshTokenModel.findOneAndDelete.mockResolvedValue({
        userId: mockUserId
      })
      userModel.findById.mockResolvedValue(mockUser)

      const result = await service.refreshTokens("valid-refresh-token")

      expect(refreshTokenModel.findOneAndDelete).toHaveBeenCalledWith({
        userId: mockUserId.toString(),
        token: sha256("valid-refresh-token"),
        expiresAt: { $gt: expect.any(Date) as Date }
      })
      expect(refreshTokenModel.create).toHaveBeenCalledWith(
        expect.objectContaining({ token: sha256("mock-token") })
      )
      expect(result).toEqual({
        accessToken: "mock-token",
        refreshToken: "mock-token"
      })
    })

    it("should throw if refresh token JWT is invalid", async () => {
      jwtService.verify.mockImplementation(() => {
        throw new Error("invalid token")
      })

      await expect(service.refreshTokens("bad-token")).rejects.toThrow(
        UnauthorizedException
      )
    })

    it("should throw if token type is not refresh", async () => {
      jwtService.verify.mockReturnValue({ sub: "123", type: "access" })

      await expect(service.refreshTokens("access-token")).rejects.toThrow(
        UnauthorizedException
      )
    })

    it("should throw if the token was already used, revoked or expired", async () => {
      refreshTokenModel.findOneAndDelete.mockResolvedValue(null)

      await expect(service.refreshTokens("used-token")).rejects.toThrow(
        UnauthorizedException
      )
      expect(refreshTokenModel.create).not.toHaveBeenCalled()
    })

    it("should throw if user not found after token verification", async () => {
      refreshTokenModel.findOneAndDelete.mockResolvedValue({
        userId: mockUserId
      })
      userModel.findById.mockResolvedValue(null)

      await expect(service.refreshTokens("valid-token")).rejects.toThrow(
        UnauthorizedException
      )
    })
  })

  describe("token payloads", () => {
    it("should give each token its type and each refresh token a unique id", async () => {
      userModel.findById.mockResolvedValue(mockUser)

      await service.renewSession(mockUserId.toString())
      await service.renewSession(mockUserId.toString())

      const payloads = jwtService.sign.mock.calls.map(
        ([payload]: [{ type: string; jti?: string }]) => payload
      )
      expect(payloads.map((p) => p.type)).toEqual([
        "access",
        "refresh",
        "access",
        "refresh"
      ])
      expect(payloads[1].jti).not.toBe(payloads[3].jti)
    })
  })

  describe("renewSession", () => {
    it("should revoke every session before opening a new one", async () => {
      userModel.findById.mockResolvedValue(mockUser)

      const result = await service.renewSession(mockUserId.toString())

      expect(refreshTokenModel.deleteMany).toHaveBeenCalledWith({
        userId: mockUserId.toString()
      })
      expect(refreshTokenModel.create).toHaveBeenCalledTimes(1)
      expect(result).toEqual({
        accessToken: "mock-token",
        refreshToken: "mock-token"
      })
    })

    it("should throw if user not found", async () => {
      userModel.findById.mockResolvedValue(null)

      await expect(service.renewSession(mockUserId.toString())).rejects.toThrow(
        UnauthorizedException
      )
    })
  })

  describe("logout", () => {
    it("should invalidate all refresh tokens for user", async () => {
      refreshTokenModel.deleteMany.mockResolvedValue({})

      await service.logout(mockUserId.toString())

      expect(refreshTokenModel.deleteMany).toHaveBeenCalledWith({
        userId: mockUserId.toString()
      })
    })
  })

  describe("validateUser", () => {
    it("should return user by payload sub", async () => {
      userModel.findById.mockResolvedValue(mockUser)

      const result = await service.validateUser({
        sub: mockUserId.toString(),
        email: "test@example.com",
        name: "Test User",
        role: Role.USER
      })

      expect(result).toEqual(mockUser)
      expect(userModel.findById).toHaveBeenCalledWith(mockUserId.toString())
    })

    it("should return null if user not found", async () => {
      userModel.findById.mockResolvedValue(null)

      const result = await service.validateUser({
        sub: "nonexistent",
        email: "x@x.com",
        name: "X",
        role: Role.USER
      })

      expect(result).toBeNull()
    })
  })
})
