import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class CreateStationDto {
  @ApiProperty({ example: 'Kitchen' })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiProperty({ example: '192.168.1.50', required: false })
  @IsOptional()
  @IsString()
  printerIp?: string;

  @ApiProperty({ example: 9100, required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(65535)
  printerPort?: number;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
