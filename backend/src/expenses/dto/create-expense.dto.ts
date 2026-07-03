import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateExpenseDto {
  @ApiProperty({ example: 150000, description: "Amount in whole so'm" })
  @IsInt()
  @Min(0)
  amount!: number;

  @ApiProperty({ example: 'Ingredients' })
  @IsString()
  @MinLength(1)
  category!: string;

  @ApiProperty({ example: 'Weekly vegetable delivery', required: false })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiProperty({ example: '2026-07-03T00:00:00.000Z' })
  @IsDateString()
  date!: string;
}
