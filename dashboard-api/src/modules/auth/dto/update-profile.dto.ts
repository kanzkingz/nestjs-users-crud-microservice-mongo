import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateIf } from 'class-validator'

/** Same profile fields as web-api's PATCH /authentication/me, plus an optional new password. */
export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'John Doe' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string

  @ApiPropertyOptional({ example: 'john@example.com', description: 'Empty string clears it' })
  @IsOptional()
  @ValidateIf((o: UpdateProfileDto) => o.email !== '')
  @IsEmail()
  email?: string

  @ApiPropertyOptional({ example: '+66 81 234 5678' })
  @IsOptional()
  @ValidateIf((o: UpdateProfileDto) => o.mobile !== '')
  @Matches(/^\+?[0-9 ()-]{6,20}$/, { message: 'mobile must be a phone number' })
  mobile?: string

  @ApiPropertyOptional({ example: 'Thailand' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  location?: string

  @ApiPropertyOptional({ description: 'data:image/... URL, at most ~100 KB; empty string removes it' })
  @IsOptional()
  @ValidateIf((o: UpdateProfileDto) => o.avatar !== '')
  @Matches(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, { message: 'avatar must be a PNG, JPEG or WebP data URL' })
  @MaxLength(140_000)
  avatar?: string

  @ApiPropertyOptional({ example: 'password1234', description: 'Signs out other sessions' })
  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  password?: string
}
