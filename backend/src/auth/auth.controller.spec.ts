import { Test, TestingModule } from "@nestjs/testing"
import { HttpStatus } from "@nestjs/common"
import { AuthController } from "./auth.controller"
import { MailService } from "../mail/mail.service"
import { AccountLinksService } from "./account-links.service"
import { AuthService } from "./auth.service"
import { Role } from "./role.enum"
import type { Response, Request } from "express"

jest.mock("./utils/cookies.util", () => ({
  setAuthCookies: jest.fn(),
  clearAuthCookies: jest.fn(),
  setRefreshCookie: jest.fn(),
  clearRefreshCookie: jest.fn()
}))

import {
  setAuthCookies,
  clearAuthCookies,
  setRefreshCookie,
  clearRefreshCookie
} from "./utils/cookies.util"

describe("AuthController", () => {
  let controller: AuthController
  let authService: Record<string, jest.Mock>
  const mail = { assertAvailable: jest.fn(), assertShareLeft: jest.fn() }
  const accountLinks = {
    sendPasswordReset: jest.fn(),
    resendConfirmation: jest.fn()
  }

  const mockRes = {
    cookie: jest.fn(),
    clearCookie: jest.fn(),
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis()
  } as unknown as Response

  const mockUser = {
    _id: "user-id",
    email: "test@example.com",
    name: "Test",
    role: Role.USER
  }

  beforeEach(async () => {
    authService = {
      register: jest.fn(),
      login: jest.fn(),
      refreshTokens: jest.fn(),
      logout: jest.fn(),
      validateUser: jest.fn()
    }

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: AccountLinksService, useValue: accountLinks },
        { provide: MailService, useValue: mail }
      ]
    }).compile()

    controller = module.get<AuthController>(AuthController)
    jest.clearAllMocks()
  })

  describe("forgotPassword", () => {
    it("should answer the same when nothing can be sent", async () => {
      accountLinks.sendPasswordReset.mockResolvedValueOnce(undefined)
      const sent = controller.forgotPassword({ email: "a@example.com" })
      accountLinks.sendPasswordReset.mockRejectedValueOnce(new Error("limit"))
      const notSent = controller.forgotPassword({ email: "b@example.com" })
      await Promise.resolve()

      expect(notSent).toEqual(sent)
    })
  })

  describe("register", () => {
    it("should not set cookies while the address is not confirmed", async () => {
      authService.register.mockResolvedValue({ confirmationSent: true })

      const result = await controller.register(
        { email: "test@example.com", password: "Password1", name: "Test" },
        mockRes
      )

      expect(result).toEqual({ confirmationSent: true })
      expect(setAuthCookies).not.toHaveBeenCalled()
      expect(setRefreshCookie).not.toHaveBeenCalled()
    })

    it("should register and set cookies", async () => {
      authService.register.mockResolvedValue({
        user: mockUser,
        accessToken: "at",
        refreshToken: "rt"
      })

      const result = await controller.register(
        { email: "test@example.com", password: "Password1", name: "Test" },
        mockRes
      )

      expect(authService.register).toHaveBeenCalled()
      expect(setAuthCookies).toHaveBeenCalledWith(mockRes, "at")
      expect(setRefreshCookie).toHaveBeenCalledWith(mockRes, "rt")
      expect(result).toEqual({ user: mockUser })
    })
  })

  describe("login", () => {
    it("should login and set cookies", async () => {
      authService.login.mockResolvedValue({
        user: mockUser,
        accessToken: "at",
        refreshToken: "rt"
      })

      const result = await controller.login(
        { email: "test@example.com", password: "Password1" },
        mockRes
      )

      expect(setAuthCookies).toHaveBeenCalledWith(mockRes, "at")
      expect(setRefreshCookie).toHaveBeenCalledWith(mockRes, "rt")
      expect(result).toEqual({ user: mockUser })
    })
  })

  describe("refresh", () => {
    it("should refresh tokens when cookie present", async () => {
      const mockReq = {
        cookies: { refresh_token: "rt" }
      } as unknown as Request

      authService.refreshTokens.mockResolvedValue({
        accessToken: "new-at",
        refreshToken: "new-rt"
      })

      const result = await controller.refresh(mockReq, mockRes)

      expect(authService.refreshTokens).toHaveBeenCalledWith("rt")
      expect(setAuthCookies).toHaveBeenCalledWith(mockRes, "new-at")
      expect(setRefreshCookie).toHaveBeenCalledWith(mockRes, "new-rt")
      expect(result).toEqual({ message: "Tokens refreshed" })
    })

    it("should return 401 when refresh cookie is missing", async () => {
      const mockReq = { cookies: {} } as unknown as Request

      await controller.refresh(mockReq, mockRes)

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(mockRes.status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED)

      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Refresh token manquant"
      })
    })
  })

  describe("logout", () => {
    it("should logout and clear cookies", async () => {
      authService.logout.mockResolvedValue(undefined)

      const result = await controller.logout(mockRes, {
        sub: "user-id",
        email: "test@example.com",
        name: "Test",
        role: Role.USER
      })

      expect(authService.logout).toHaveBeenCalledWith("user-id")
      expect(clearAuthCookies).toHaveBeenCalledWith(mockRes)
      expect(clearRefreshCookie).toHaveBeenCalledWith(mockRes)
      expect(result).toEqual({ message: "Déconnexion réussie" })
    })
  })

  describe("getProfile", () => {
    it("should return full user data when validateUser succeeds", async () => {
      const payload = {
        sub: "user-id",
        email: "test@example.com",
        name: "Test",
        role: Role.USER
      }

      const fullUser = {
        _id: "user-id",
        email: "test@example.com",
        name: "Test",
        role: Role.USER,
        bio: "Hello",
        avatarUrl: "https://example.com/avatar.jpg",
        toObject: jest.fn().mockReturnValue({
          _id: "user-id",
          email: "test@example.com",
          name: "Test",
          role: Role.USER,
          bio: "Hello",
          avatarUrl: "https://example.com/avatar.jpg",
          password: "hashed",
          __v: 0
        })
      }
      authService.validateUser.mockResolvedValue(fullUser)

      const result = await controller.getProfile(payload)

      expect(authService.validateUser).toHaveBeenCalledWith(payload)
      expect(result).not.toHaveProperty("password")
      expect(result).not.toHaveProperty("__v")
      expect(result).toHaveProperty("email", "test@example.com")
    })

    it("should return JWT payload data when validateUser returns null", async () => {
      const payload = {
        sub: "user-id",
        email: "test@example.com",
        name: "Test",
        role: Role.USER
      }

      authService.validateUser.mockResolvedValue(null)

      const result = await controller.getProfile(payload)

      expect(result).toEqual({
        id: "user-id",
        email: "test@example.com",
        name: "Test",
        role: Role.USER
      })
    })
  })
})
