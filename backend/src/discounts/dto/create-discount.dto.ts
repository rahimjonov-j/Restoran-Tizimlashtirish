import { ApiProperty } from '@nestjs/swagger';
import { DiscountTarget, DiscountType } from '@prisma/client';
import { IsBoolean, IsDateString, IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { MenuItemMatchesTarget } from '../validators/menu-item-target.validator';

export class CreateDiscountDto {
  @ApiProperty({ enum: DiscountType, example: DiscountType.PERCENT })
  @IsEnum(DiscountType)
  type!: DiscountType;

  @ApiProperty({ example: 10, description: 'Percent (0-100) or a flat so\'m amount, depending on type' })
  @IsInt()
  @Min(0)
  value!: number;

  @ApiProperty({ enum: DiscountTarget, example: DiscountTarget.ITEM })
  @IsEnum(DiscountTarget)
  target!: DiscountTarget;

  @ApiProperty({
    example: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    required: false,
    description: 'Required when target=ITEM, must be omitted when target=ORDER',
  })
  @MenuItemMatchesTarget()
  menuItemId?: string;

  @ApiProperty({ example: '2026-07-01T00:00:00.000Z' })
  @IsDateString()
  validFrom!: string;

  @ApiProperty({ example: '2026-07-31T23:59:59.000Z' })
  @IsDateString()
  validTo!: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
