import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class CreateRestaurantDto {
  @ApiProperty({ example: 'Osh Markazi' })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiProperty({ example: 'Tashkent, Chilonzor 12' })
  @IsString()
  @MinLength(1)
  address!: string;

  @ApiProperty({ example: '+998901234567' })
  @IsString()
  @Matches(/^\+998\d{9}$/, { message: 'phone must be in +998XXXXXXXXX format' })
  phone!: string;

  @ApiProperty({ example: 'basic', required: false, default: 'basic' })
  @IsOptional()
  @IsString()
  tariff?: string;
}
