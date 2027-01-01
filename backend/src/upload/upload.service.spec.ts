import { Test, TestingModule } from "@nestjs/testing"
import { getModelToken } from "@nestjs/mongoose"
import {
  BadRequestException,
  NotFoundException,
  ForbiddenException
} from "@nestjs/common"
import { Types } from "mongoose"
import { UploadService } from "./upload.service"
import { Image } from "./entities/image.entity"
import { STORAGE_SERVICE } from "./storage/storage.interface"

describe("UploadService", () => {
  let service: UploadService
  let imageModel: Record<string, jest.Mock>
  let storage: Record<string, jest.Mock>

  const userId = new Types.ObjectId().toString()

  beforeEach(async () => {
    imageModel = {
      create: jest.fn(),
      countDocuments: jest.fn().mockResolvedValue(0),
      find: jest.fn(),
      findOne: jest.fn(),
      deleteOne: jest.fn()
    }
    storage = {
      upload: jest.fn(),
      delete: jest.fn()
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UploadService,
        { provide: getModelToken(Image.name), useValue: imageModel },
        { provide: STORAGE_SERVICE, useValue: storage }
      ]
    }).compile()

    service = module.get<UploadService>(UploadService)
  })

  describe("upload", () => {
    const validFile = {
      mimetype: "image/jpeg",
      size: 1024 * 1024,
      buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]),
      originalname: "photo.jpg"
    } as Express.Multer.File

    it("should upload a valid image", async () => {
      const storageResult = {
        originalUrl: "http://localhost/original.jpg",
        thumbnailUrl: "http://localhost/thumb.jpg",
        mediumUrl: "http://localhost/medium.jpg",
        publicId: "uuid-123"
      }
      storage.upload.mockResolvedValue(storageResult)
      imageModel.create.mockResolvedValue({ ...storageResult, userId })

      const result = await service.upload(validFile, userId)

      expect(storage.upload).toHaveBeenCalledWith(
        validFile.buffer,
        validFile.originalname,
        validFile.mimetype
      )
      expect(imageModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          ...storageResult,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          userId: expect.any(Types.ObjectId)
        })
      )
      expect(result).toBeDefined()
    })

    it("should refuse more images than an account can hold", async () => {
      imageModel.countDocuments.mockResolvedValue(500)

      await expect(service.upload(validFile, userId)).rejects.toThrow(
        ForbiddenException
      )
      expect(storage.upload).not.toHaveBeenCalled()
    })

    it("should reject unsupported mime types", async () => {
      const badFile = {
        ...validFile,
        mimetype: "image/gif"
      }

      await expect(service.upload(badFile, userId)).rejects.toThrow(
        BadRequestException
      )
    })

    it("should reject files exceeding 5MB", async () => {
      const bigFile = {
        ...validFile,
        size: 6 * 1024 * 1024
      }

      await expect(service.upload(bigFile, userId)).rejects.toThrow(
        BadRequestException
      )
    })
  })

  describe("delete", () => {
    it("should delete an image owned by the user", async () => {
      const image = {
        _id: new Types.ObjectId(),
        publicId: "uuid-123",
        userId: new Types.ObjectId(userId)
      }
      imageModel.findOne.mockResolvedValue(image)
      storage.delete.mockResolvedValue(undefined)
      imageModel.deleteOne.mockResolvedValue({})

      await service.delete("uuid-123", userId)

      expect(storage.delete).toHaveBeenCalledWith("uuid-123")
      expect(imageModel.deleteOne).toHaveBeenCalledWith({ _id: image._id })
    })

    it("should throw NotFoundException if image not found", async () => {
      imageModel.findOne.mockResolvedValue(null)

      await expect(service.delete("nonexistent", userId)).rejects.toThrow(
        NotFoundException
      )
    })

    it("should throw ForbiddenException if user is not the owner", async () => {
      const otherUserId = new Types.ObjectId()
      const image = {
        _id: new Types.ObjectId(),
        publicId: "uuid-123",
        userId: otherUserId
      }
      imageModel.findOne.mockResolvedValue(image)

      await expect(service.delete("uuid-123", userId)).rejects.toThrow(
        ForbiddenException
      )
    })
  })

  describe("deleteOwnedImage", () => {
    const image = {
      _id: new Types.ObjectId(),
      publicId: "uuid-123",
      userId: new Types.ObjectId(userId)
    }

    it("should delete the image of its owner", async () => {
      imageModel.findOne.mockResolvedValue(image)

      await service.deleteOwnedImage("uuid-123", userId)

      expect(storage.delete).toHaveBeenCalledWith("uuid-123")
      expect(imageModel.deleteOne).toHaveBeenCalledWith({ _id: image._id })
    })

    it("should keep an image that belongs to someone else", async () => {
      imageModel.findOne.mockResolvedValue(image)

      await service.deleteOwnedImage(
        "uuid-123",
        new Types.ObjectId().toString()
      )

      expect(storage.delete).not.toHaveBeenCalled()
      expect(imageModel.deleteOne).not.toHaveBeenCalled()
    })

    it("should do nothing if image not found", async () => {
      imageModel.findOne.mockResolvedValue(null)

      await service.deleteOwnedImage("nonexistent", userId)

      expect(storage.delete).not.toHaveBeenCalled()
    })
  })

  describe("deleteByOwner", () => {
    it("should delete the images of the owner that are not used elsewhere", async () => {
      imageModel.find.mockResolvedValue([{ _id: "1", publicId: "avatar" }])

      await service.deleteByOwner(userId, ["used"])

      expect(imageModel.find).toHaveBeenCalledWith({
        userId: new Types.ObjectId(userId),
        publicId: { $nin: ["used"] }
      })
      expect(storage.delete).toHaveBeenCalledWith("avatar")
      expect(imageModel.deleteOne).toHaveBeenCalledWith({ _id: "1" })
    })
  })
})
