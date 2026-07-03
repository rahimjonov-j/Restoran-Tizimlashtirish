import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateHallDto {
  @ApiProperty({ example: 'Main Hall' })
  @IsString()
  @MinLength(1)
  name!: string;
}
