import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { HydratedDocument, Schema as MongooseSchema, Types } from "mongoose"

export enum LinkPurpose {
  CONFIRM_EMAIL = "confirm-email",
  RESET_PASSWORD = "reset-password"
}

export type AccountLinkDocument = HydratedDocument<AccountLink>

/** A link sent by email. It works once, and a new one replaces the previous one. */
@Schema({ timestamps: true })
export class AccountLink {
  // `Types.ObjectId` here would keep strings as they are, so some queries would miss
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  })
  userId: Types.ObjectId

  @Prop({ type: String, enum: LinkPurpose, required: true })
  purpose: LinkPurpose

  // The address that received the link, so the one that it proves
  @Prop({ required: true })
  email: string

  @Prop({ required: true, unique: true })
  tokenHash: string

  @Prop({ required: true })
  expiresAt: Date
}

export const AccountLinkSchema = SchemaFactory.createForClass(AccountLink)

AccountLinkSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
