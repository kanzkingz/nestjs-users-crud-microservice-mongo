import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  ValidateIf,
  MaxLength,
  MinLength,
} from 'class-validator'

export class LoginDto {
  @ApiProperty({ example: 'john' })
  @IsString()
  @IsNotEmpty()
  username: string

  @ApiProperty({ example: 'password1234' })
  @IsString()
  @IsNotEmpty()
  password: string
}

export class RegisterDto {
  @ApiProperty({ example: 'john', description: '4-20 chars: a-z, 0-9, _' })
  @IsString()
  @Matches(/^[a-zA-Z0-9_]{4,20}$/, {
    message: 'username must be 4-20 characters: letters, numbers or _',
  })
  username: string

  @ApiProperty({ example: 'password1234' })
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  password: string

  @ApiPropertyOptional({ example: 'John Doe' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string

  @ApiPropertyOptional({ example: 'john@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string
}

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
}
