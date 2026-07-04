import type { Money } from './common';

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  sortOrder: number;
}

export type QuickNoteTag = 'NO_ONION' | 'SPICY' | 'NOT_SPICY' | 'SEPARATE_DISH';

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string;
  price: Money;
  imageUrl: string | null;
  isAvailable: boolean;
}
