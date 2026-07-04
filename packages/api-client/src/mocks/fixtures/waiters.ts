import type { Waiter } from '../../types';

export interface WaiterSeed extends Waiter {
  pin: string;
}

export const waiters: WaiterSeed[] = [
  { id: 'w-1', restaurantId: 'rest-1', name: 'Aziz Karimov', avatarLetter: 'A', pin: '1111' },
  { id: 'w-2', restaurantId: 'rest-1', name: 'Dilnoza Yusupova', avatarLetter: 'D', pin: '2222' },
  { id: 'w-3', restaurantId: 'rest-1', name: 'Bekzod Rashidov', avatarLetter: 'B', pin: '3333' },
  { id: 'w-4', restaurantId: 'rest-2', name: 'Nodira Egamova', avatarLetter: 'N', pin: '4444' },
  { id: 'w-5', restaurantId: 'rest-2', name: 'Sardor Toshev', avatarLetter: 'S', pin: '5555' },
];
