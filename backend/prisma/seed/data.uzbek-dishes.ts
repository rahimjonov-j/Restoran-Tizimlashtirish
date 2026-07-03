export const STATION_NAMES = ['Oshxona', 'Shashlik/Mangal', 'Bar'] as const;
export type StationName = (typeof STATION_NAMES)[number];

export const CATEGORY_NAMES = [
  'Milliy taomlar',
  'Shashliklar',
  'Salatlar',
  'Fast-food',
  'Ichimliklar',
  'Shirinliklar',
] as const;
export type CategoryName = (typeof CATEGORY_NAMES)[number];

export interface DishSeed {
  name: string;
  category: CategoryName;
  station: StationName;
  priceMin: number;
  priceMax: number;
}

export const DISH_POOL: DishSeed[] = [
  // Milliy taomlar (Oshxona)
  { name: "Osh (Toshkent palov)", category: 'Milliy taomlar', station: 'Oshxona', priceMin: 28000, priceMax: 38000 },
  { name: 'Norin', category: 'Milliy taomlar', station: 'Oshxona', priceMin: 25000, priceMax: 32000 },
  { name: "Qovurma lag'mon", category: 'Milliy taomlar', station: 'Oshxona', priceMin: 26000, priceMax: 34000 },
  { name: "Jizza lag'mon", category: 'Milliy taomlar', station: 'Oshxona', priceMin: 26000, priceMax: 34000 },
  { name: 'Manti (5 dona)', category: 'Milliy taomlar', station: 'Oshxona', priceMin: 22000, priceMax: 30000 },
  { name: 'Chuchvara', category: 'Milliy taomlar', station: 'Oshxona', priceMin: 20000, priceMax: 28000 },
  { name: 'Dimlama', category: 'Milliy taomlar', station: 'Oshxona', priceMin: 30000, priceMax: 40000 },
  { name: 'Mastava', category: 'Milliy taomlar', station: 'Oshxona', priceMin: 15000, priceMax: 20000 },
  { name: "Qovurdoq", category: 'Milliy taomlar', station: 'Oshxona', priceMin: 32000, priceMax: 42000 },

  // Shashliklar (Shashlik/Mangal)
  { name: 'Qiyma shashlik (1 sixi)', category: 'Shashliklar', station: 'Shashlik/Mangal', priceMin: 18000, priceMax: 24000 },
  { name: 'Jigar shashlik (1 sixi)', category: 'Shashliklar', station: 'Shashlik/Mangal', priceMin: 18000, priceMax: 24000 },
  { name: 'Tovuq shashlik (1 sixi)', category: 'Shashliklar', station: 'Shashlik/Mangal', priceMin: 20000, priceMax: 27000 },
  { name: 'Dumba shashlik (1 sixi)', category: 'Shashliklar', station: 'Shashlik/Mangal', priceMin: 22000, priceMax: 30000 },
  { name: 'Lyulya kabob (1 sixi)', category: 'Shashliklar', station: 'Shashlik/Mangal', priceMin: 20000, priceMax: 28000 },
  { name: "Qo'y go'shti shashlik (1 sixi)", category: 'Shashliklar', station: 'Shashlik/Mangal', priceMin: 24000, priceMax: 32000 },

  // Salatlar (Oshxona)
  { name: 'Achchiq-chuchuk', category: 'Salatlar', station: 'Oshxona', priceMin: 12000, priceMax: 18000 },
  { name: 'Vitamin salat', category: 'Salatlar', station: 'Oshxona', priceMin: 14000, priceMax: 20000 },
  { name: 'Toshkent salat', category: 'Salatlar', station: 'Oshxona', priceMin: 16000, priceMax: 22000 },
  { name: 'Sezar salat', category: 'Salatlar', station: 'Oshxona', priceMin: 22000, priceMax: 30000 },

  // Fast-food (Oshxona)
  { name: 'Somsa (gosht)', category: 'Fast-food', station: 'Oshxona', priceMin: 8000, priceMax: 12000 },
  { name: 'Somsa (kartoshka)', category: 'Fast-food', station: 'Oshxona', priceMin: 7000, priceMax: 10000 },
  { name: 'Lavash', category: 'Fast-food', station: 'Oshxona', priceMin: 18000, priceMax: 25000 },
  { name: 'Burger', category: 'Fast-food', station: 'Oshxona', priceMin: 20000, priceMax: 28000 },
  { name: 'Hot-dog', category: 'Fast-food', station: 'Oshxona', priceMin: 15000, priceMax: 20000 },

  // Ichimliklar (Bar)
  { name: "Qora choy (choynak)", category: 'Ichimliklar', station: 'Bar', priceMin: 8000, priceMax: 12000 },
  { name: "Ko'k choy (choynak)", category: 'Ichimliklar', station: 'Bar', priceMin: 8000, priceMax: 12000 },
  { name: 'Kompot', category: 'Ichimliklar', station: 'Bar', priceMin: 9000, priceMax: 14000 },
  { name: 'Limonad (0.5L)', category: 'Ichimliklar', station: 'Bar', priceMin: 10000, priceMax: 15000 },
  { name: 'Koka-kola (0.5L)', category: 'Ichimliklar', station: 'Bar', priceMin: 10000, priceMax: 15000 },
  { name: 'Olma sharbati', category: 'Ichimliklar', station: 'Bar', priceMin: 12000, priceMax: 18000 },
  { name: 'Ayron', category: 'Ichimliklar', station: 'Bar', priceMin: 8000, priceMax: 12000 },
  { name: 'Mineral suv', category: 'Ichimliklar', station: 'Bar', priceMin: 6000, priceMax: 9000 },

  // Shirinliklar (Bar)
  { name: 'Napoleon tort', category: 'Shirinliklar', station: 'Bar', priceMin: 18000, priceMax: 24000 },
  { name: "Myod tort ('Medovik')", category: 'Shirinliklar', station: 'Bar', priceMin: 18000, priceMax: 24000 },
  { name: 'Muzqaymoq', category: 'Shirinliklar', station: 'Bar', priceMin: 10000, priceMax: 16000 },
  { name: 'Baklava', category: 'Shirinliklar', station: 'Bar', priceMin: 15000, priceMax: 20000 },
];

export const WAITER_NAMES = [
  'Aziz Karimov',
  'Dilnoza Yusupova',
  'Bekzod Rashidov',
  'Malika Tosheva',
  'Sardor Umarov',
  'Nilufar Aliyeva',
];

export const EXPENSE_CATEGORIES = ['Ijara', "Ta'minot", 'Kommunal', 'Ish haqi', 'Boshqa'] as const;

export const ORDER_NOTES = [
  "achchiq bo'lmasin",
  'tez tayyorlansin',
  'sho\'r kam bo\'lsin',
  'alohida idishda',
  "piyoz bo'lmasin",
];
