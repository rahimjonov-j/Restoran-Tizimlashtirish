import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsUUID, Min } from 'class-validator';

export class CreateTableDto {
  @ApiProperty({ example: '3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  @IsUUID()
  hallId!: string;

  @ApiProperty({ example: 12 })
  @IsInt()
  @Min(1)
  number!: number;
}
