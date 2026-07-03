import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, IsOptional } from 'class-validator';

export class RevenueQueryDto {
  @ApiProperty({ required: false, example: '2026-06-03', description: 'Defaults to 30 days before `to`' })
  @IsOptional()
  @IsISO8601()
  from?: string;

  @ApiProperty({ required: false, example: '2026-07-03', description: 'Defaults to now' })
  @IsOptional()
  @IsISO8601()
  to?: string;
}
