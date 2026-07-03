import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class SelectRestaurantDto {
  @ApiProperty()
  @IsUUID()
  restaurantId!: string;
}
