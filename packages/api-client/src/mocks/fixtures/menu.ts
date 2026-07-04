import type { MenuCategory, MenuItem } from '../../types';

export const menuCategories: MenuCategory[] = [
  { id: 'cat-1-1', restaurantId: 'rest-1', name: 'Issiq taomlar', sortOrder: 1 },
  { id: 'cat-1-2', restaurantId: 'rest-1', name: 'Salatlar', sortOrder: 2 },
  { id: 'cat-1-3', restaurantId: 'rest-1', name: 'Ichimliklar', sortOrder: 3 },
  { id: 'cat-1-4', restaurantId: 'rest-1', name: 'Desertlar', sortOrder: 4 },

  { id: 'cat-2-1', restaurantId: 'rest-2', name: 'Issiq taomlar', sortOrder: 1 },
  { id: 'cat-2-2', restaurantId: 'rest-2', name: 'Salatlar', sortOrder: 2 },
  { id: 'cat-2-3', restaurantId: 'rest-2', name: 'Ichimliklar', sortOrder: 3 },
  { id: 'cat-2-4', restaurantId: 'rest-2', name: 'Desertlar', sortOrder: 4 },
];

export const menuItems: MenuItem[] = [
  // rest-1 — Issiq taomlar
  { id: 'item-1-1', restaurantId: 'rest-1', categoryId: 'cat-1-1', name: 'Osh (palov)', description: 'An\'anaviy o\'zbek palovi, qo\'y go\'shti bilan', price: 35000, imageUrl: null, isAvailable: true },
  { id: 'item-1-2', restaurantId: 'rest-1', categoryId: 'cat-1-1', name: "Lag'mon", description: 'Qo\'lda tortilgan xamir, sabzavotli qovurma sous', price: 32000, imageUrl: null, isAvailable: true },
  { id: 'item-1-3', restaurantId: 'rest-1', categoryId: 'cat-1-1', name: 'Manti', description: '4 dona, qatlama xamirda, sarimsoqli qatiq bilan', price: 28000, imageUrl: null, isAvailable: true },
  { id: 'item-1-4', restaurantId: 'rest-1', categoryId: 'cat-1-1', name: "Shashlik (jo'ja)", description: 'Ko\'mirda pishirilgan tovuq shashlik, piyoz bilan', price: 30000, imageUrl: null, isAvailable: false },
  { id: 'item-1-5', restaurantId: 'rest-1', categoryId: 'cat-1-1', name: 'Dimlama', description: 'Sabzavot va go\'sht bug\'da dimlangan', price: 33000, imageUrl: null, isAvailable: true },
  // rest-1 — Salatlar
  { id: 'item-1-6', restaurantId: 'rest-1', categoryId: 'cat-1-2', name: 'Achchiq-chuchuk', description: 'Pomidor, piyoz, ko\'katlar', price: 12000, imageUrl: null, isAvailable: true },
  { id: 'item-1-7', restaurantId: 'rest-1', categoryId: 'cat-1-2', name: 'Vinegret', description: 'Lavlagi, kartoshka, no\'xat, o\'simlik yog\'i', price: 14000, imageUrl: null, isAvailable: true },
  { id: 'item-1-8', restaurantId: 'rest-1', categoryId: 'cat-1-2', name: 'Loviya salat', description: 'Qizil loviya, tuxum, mayonez', price: 15000, imageUrl: null, isAvailable: true },
  { id: 'item-1-9', restaurantId: 'rest-1', categoryId: 'cat-1-2', name: 'Sezar salat', description: 'Tovuq, krouton, parmezan, sezar sous', price: 22000, imageUrl: null, isAvailable: true },
  // rest-1 — Ichimliklar
  { id: 'item-1-10', restaurantId: 'rest-1', categoryId: 'cat-1-3', name: "Qora choy", description: 'Choynakda, 2 kishiga', price: 8000, imageUrl: null, isAvailable: true },
  { id: 'item-1-11', restaurantId: 'rest-1', categoryId: 'cat-1-3', name: "Ko'k choy", description: 'Choynakda, 2 kishiga', price: 8000, imageUrl: null, isAvailable: true },
  { id: 'item-1-12', restaurantId: 'rest-1', categoryId: 'cat-1-3', name: 'Kompot', description: 'Mavsumiy mevalardan, 0.5L', price: 10000, imageUrl: null, isAvailable: true },
  { id: 'item-1-13', restaurantId: 'rest-1', categoryId: 'cat-1-3', name: 'Coca-Cola 0.5L', description: 'Muzli', price: 12000, imageUrl: null, isAvailable: true },
  // rest-1 — Desertlar
  { id: 'item-1-14', restaurantId: 'rest-1', categoryId: 'cat-1-4', name: 'Napoleon tort', description: 'Uy tortlari, bir bo\'lak', price: 18000, imageUrl: null, isAvailable: true },
  { id: 'item-1-15', restaurantId: 'rest-1', categoryId: 'cat-1-4', name: 'Muzqaymoq', description: '2 shar, tanlangan mazza', price: 14000, imageUrl: null, isAvailable: true },
  { id: 'item-1-16', restaurantId: 'rest-1', categoryId: 'cat-1-4', name: 'Baklava', description: 'Yong\'oqli, asalli', price: 16000, imageUrl: null, isAvailable: true },

  // rest-2 — Issiq taomlar
  { id: 'item-2-1', restaurantId: 'rest-2', categoryId: 'cat-2-1', name: 'Somsa', description: 'Tandirda pishirilgan, go\'shtli', price: 12000, imageUrl: null, isAvailable: true },
  { id: 'item-2-2', restaurantId: 'rest-2', categoryId: 'cat-2-1', name: "Lag'mon", description: 'Qo\'lda tortilgan xamir, qovurma sous', price: 30000, imageUrl: null, isAvailable: true },
  { id: 'item-2-3', restaurantId: 'rest-2', categoryId: 'cat-2-1', name: 'Norin', description: 'Qo\'lda kesilgan xamir va go\'sht', price: 34000, imageUrl: null, isAvailable: true },
  { id: 'item-2-4', restaurantId: 'rest-2', categoryId: 'cat-2-1', name: "Qovurma lag'mon", description: 'Vok qozonda qovurilgan', price: 32000, imageUrl: null, isAvailable: true },
  { id: 'item-2-5', restaurantId: 'rest-2', categoryId: 'cat-2-1', name: 'Jarkop', description: 'Kartoshka, go\'sht, sabzavot dimlama', price: 31000, imageUrl: null, isAvailable: true },
  // rest-2 — Salatlar
  { id: 'item-2-6', restaurantId: 'rest-2', categoryId: 'cat-2-2', name: 'Achchiq-chuchuk', description: 'Pomidor, piyoz, ko\'katlar', price: 12000, imageUrl: null, isAvailable: true },
  { id: 'item-2-7', restaurantId: 'rest-2', categoryId: 'cat-2-2', name: 'Sezar salat', description: 'Tovuq, krouton, parmezan, sezar sous', price: 22000, imageUrl: null, isAvailable: false },
  { id: 'item-2-8', restaurantId: 'rest-2', categoryId: 'cat-2-2', name: 'Oliv salat', description: 'Zaytun, pomidor, brinza pishloq', price: 20000, imageUrl: null, isAvailable: true },
  // rest-2 — Ichimliklar
  { id: 'item-2-9', restaurantId: 'rest-2', categoryId: 'cat-2-3', name: 'Qora choy', description: 'Choynakda, 2 kishiga', price: 8000, imageUrl: null, isAvailable: true },
  { id: 'item-2-10', restaurantId: 'rest-2', categoryId: 'cat-2-3', name: 'Limonad', description: 'Uy sharoitida tayyorlangan, 0.5L', price: 11000, imageUrl: null, isAvailable: true },
  { id: 'item-2-11', restaurantId: 'rest-2', categoryId: 'cat-2-3', name: 'Anor sharbati', description: 'Tabiiy siqilgan, 0.3L', price: 15000, imageUrl: null, isAvailable: true },
  // rest-2 — Desertlar
  { id: 'item-2-12', restaurantId: 'rest-2', categoryId: 'cat-2-4', name: 'Halva', description: 'Yong\'oqli, bir bo\'lak', price: 10000, imageUrl: null, isAvailable: true },
  { id: 'item-2-13', restaurantId: 'rest-2', categoryId: 'cat-2-4', name: 'Muzqaymoq', description: '2 shar, tanlangan mazza', price: 14000, imageUrl: null, isAvailable: true },
  { id: 'item-2-14', restaurantId: 'rest-2', categoryId: 'cat-2-4', name: 'Pahlava', description: 'Yong\'oqli, asalli', price: 16000, imageUrl: null, isAvailable: true },
];
