import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, IsOptional } from 'class-validator';

export class WaitersQueryDto {
  @ApiProperty({ required: false, description: 'Defaults to 30 days before `to`' })
  @IsOptional()
  @IsISO8601()
  from?: string;

  @ApiProperty({ required: false, description: 'Defaults to now' })
  @IsOptional()
  @IsISO8601()
  to?: string;
}
