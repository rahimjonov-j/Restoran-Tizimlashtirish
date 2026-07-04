export interface Waiter {
  id: string;
  restaurantId: string;
  name: string;
  /** First letter of `name`, precomputed for the avatar card. */
  avatarLetter: string;
}

export interface LoginPinPayload {
  pin: string;
}

export interface LoginPinResult {
  token: string;
  waiter: Waiter;
  restaurant: { id: string; name: string };
}
