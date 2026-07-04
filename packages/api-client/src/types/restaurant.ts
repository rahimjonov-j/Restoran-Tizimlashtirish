export interface Restaurant {
  id: string;
  name: string;
  address: string;
}

export interface Hall {
  id: string;
  restaurantId: string;
  name: string;
  sortOrder: number;
}
