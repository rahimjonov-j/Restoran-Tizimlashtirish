import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class UpdateTariffDto {
  @ApiProperty({ example: 'premium' })
  @IsString()
  @MinLength(1)
  tariff!: string;
}
