import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsISO8601, IsOptional, Max, Min } from 'class-validator';

export class TopItemsQueryDto {
  @ApiProperty({ required: false, description: 'Defaults to 30 days before `to`' })
  @IsOptional()
  @IsISO8601()
  from?: string;

  @ApiProperty({ required: false, description: 'Defaults to now' })
  @IsOptional()
  @IsISO8601()
  to?: string;

  @ApiProperty({ required: false, example: 10, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiProperty({ required: false, enum: ['top', 'bottom'], default: 'top' })
  @IsOptional()
  @IsIn(['top', 'bottom'])
  order?: 'top' | 'bottom';
}
