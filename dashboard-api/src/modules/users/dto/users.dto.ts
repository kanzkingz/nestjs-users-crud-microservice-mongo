import { ApiProperty, ApiPropertyOptional, PartialType, OmitType } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  ArrayNotEmpty,
  IsArray,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator'
import { ROLES, STATUSES } from '../../../constants'

export class CreateUserDto {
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

  @ApiPropertyOptional({ example: ['user'], enum: ROLES, isArray: true })
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsIn(ROLES, { each: true })
  roles?: string[]

  @ApiPropertyOptional({ example: 'active', enum: STATUSES })
  @IsOptional()
  @IsIn(STATUSES)
  status?: string
}

export class UpdateUserDto extends PartialType(OmitType(CreateUserDto, ['username'] as const)) {}

export class QueryUserDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number

  @ApiPropertyOptional({ description: 'Search username, name or email' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string

  @ApiPropertyOptional({ enum: ROLES })
  @IsOptional()
  @IsIn(ROLES)
  role?: string

  @ApiPropertyOptional({ enum: STATUSES })
  @IsOptional()
  @IsIn(STATUSES)
  status?: string
}
