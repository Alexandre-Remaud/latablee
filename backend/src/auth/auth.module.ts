import { Module } from "@nestjs/common"
import { JwtModule } from "@nestjs/jwt"
import { PassportModule } from "@nestjs/passport"
import { MongooseModule } from "@nestjs/mongoose"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { MailModule } from "../mail/mail.module"
import { AccountLinksService } from "./account-links.service"
import { AuthController } from "./auth.controller"
import { AuthService } from "./auth.service"
import { JwtStrategy } from "./jwt.strategy"
import { User, UserSchema } from "../users/entities/user.entity"
import {
  RefreshToken,
  RefreshTokenSchema
} from "./entities/refresh-token.entity"
import { AccountLink, AccountLinkSchema } from "./entities/account-link.entity"

@Module({
  imports: [
    MailModule,
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>("JWT_SECRET"),
        signOptions: {
          expiresIn: "15m"
        }
      }),
      inject: [ConfigService]
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
      { name: AccountLink.name, schema: AccountLinkSchema }
    ])
  ],
  controllers: [AuthController],
  providers: [AuthService, AccountLinksService, JwtStrategy],
  exports: [AuthService, AccountLinksService, JwtStrategy, MailModule]
})
export class AuthModule {}
