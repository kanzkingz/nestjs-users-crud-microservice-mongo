import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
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
