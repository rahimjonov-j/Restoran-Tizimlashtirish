import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsUUID, Min } from 'class-validator';
import { TableStatus } from '@prisma/client';

export class UpdateTableDto {
  @ApiProperty({ example: 12, required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  number?: number;

  @ApiProperty({ enum: TableStatus, required: false })
  @IsOptional()
  @IsEnum(TableStatus)
  status?: TableStatus;

  @ApiProperty({ example: '3fa85f64-5717-4562-b3fc-2c963f66afa6', required: false })
  @IsOptional()
  @IsUUID()
  hallId?: string;
}
