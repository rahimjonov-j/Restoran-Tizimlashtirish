import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, IsUUID, Min, MinLength } from 'class-validator';

export class CreateMenuItemDto {
  @ApiProperty({ example: 'Caesar Salad' })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiProperty({ example: 45000, description: "Price in whole so'm" })
  @IsInt()
  @Min(0)
  price!: number;

  @ApiProperty({ example: '3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  @IsUUID()
  categoryId!: string;

  @ApiProperty({ example: '3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  @IsUUID()
  stationId!: string;

  @ApiProperty({ example: 'https://cdn.example.com/salad.jpg', required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
