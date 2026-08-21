import type { Category, MenuItem, Notice } from '../types/menu'

/**
 * Temporary in-app seed/mock data.
 *
 * This stands in for `GET /api/menu` until the backend + Supabase database
 * are wired up. Both frontends import from here for now via a small data
 * hook (`useMenuData` / `useAdminData`) so swapping this out for a real
 * fetch() later is a one-file change, not a rewrite.
 */

export const defaultCategories: Category[] = [
  { id: 'coffee',   name: 'Coffee',      icon: '☕', order: 1, active: true },
  { id: 'tea',      name: 'Tea',         icon: '🍵', order: 2, active: true },
  { id: 'cold',     name: 'Cold Drinks', icon: '🧊', order: 3, active: true },
  { id: 'food',     name: 'Food',        icon: '🥐', order: 4, active: true },
  { id: 'pastry',   name: 'Pastries',    icon: '🧁', order: 5, active: true },
]

export const defaultMenuItems: MenuItem[] = [
  { id: 'c1', categoryId: 'coffee', name: 'Espresso',         description: 'Single origin double shot. Rich, intense, velvet crema.',                                      price: 3.50, available: true,  popular: true  , hasHalfFull: false },
  { id: 'c2', categoryId: 'coffee', name: 'Flat White',       description: 'Micro-foamed whole milk over a ristretto double shot.',                                        price: 4.80, available: true,  popular: true  , hasHalfFull: false },
  { id: 'c3', categoryId: 'coffee', name: 'Cappuccino',       description: 'Equal parts espresso, steamed milk, and dry foam. A classic.',                                 price: 4.50, available: true                  , hasHalfFull: false },
  { id: 'c4', categoryId: 'coffee', name: 'Latte',            description: 'Smooth espresso with silky steamed milk. A house staple.',                                     price: 5.00, available: true                  , hasHalfFull: false },
  { id: 'c5', categoryId: 'coffee', name: 'Pour Over',        description: 'Single origin, hand-brewed to order. Ask your barista about today\'s selection.',              price: 5.50, available: true,  popular: true,  note: 'Seasonal rotation — ask your barista' , hasHalfFull: false },
  { id: 'c6', categoryId: 'coffee', name: 'Cold Brew',        description: '18-hour slow extraction. Served over ice with optional oat milk.',                             price: 5.80, available: true                  , hasHalfFull: false },
  { id: 'c7', categoryId: 'coffee', name: 'Cortado',          description: 'Espresso balanced with equal parts warm milk. Small and precise.',                             price: 4.20, available: true                  , hasHalfFull: false },
  { id: 'c8', categoryId: 'coffee', name: 'Macchiato',        description: 'Espresso marked with a small cloud of frothed milk.',                                          price: 3.80, available: false                 , hasHalfFull: false },
  { id: 't1', categoryId: 'tea',    name: 'Matcha Latte',     description: 'Ceremonial grade matcha, oat milk, light honey. Earthy and smooth.',                           price: 5.50, available: true,  popular: true  , hasHalfFull: false },
  { id: 't2', categoryId: 'tea',    name: 'Chai Latte',       description: 'House-spiced masala chai with warm oat milk and a sprinkle of cinnamon.',                      price: 5.20, available: true                  , hasHalfFull: false },
  { id: 't3', categoryId: 'tea',    name: 'Earl Grey',        description: 'Loose-leaf bergamot blend. Served in a glass pot.',                                            price: 4.00, available: true                  , hasHalfFull: false },
  { id: 't4', categoryId: 'tea',    name: 'Sencha Green',     description: 'Japanese sencha, brewed at 75°C. Clean and verdant.',                                          price: 4.20, available: true                  , hasHalfFull: false },
  { id: 't5', categoryId: 'tea',    name: 'Hibiscus Cooler',  description: 'Chilled hibiscus, rose water, and a squeeze of Meyer lemon.',                                  price: 4.80, available: true                  , hasHalfFull: false },
  { id: 'd1', categoryId: 'cold',   name: 'House Lemonade',   description: 'House-pressed lemon juice, elderflower syrup, sparkling water.',                               price: 4.50, available: true,  popular: true  , hasHalfFull: false },
  { id: 'd2', categoryId: 'cold',   name: 'Iced Matcha',      description: 'Ceremonial matcha shaken with oat milk and a hint of vanilla.',                                price: 6.00, available: true                  , hasHalfFull: false },
  { id: 'd3', categoryId: 'cold',   name: 'Watermelon Mint',  description: 'Fresh watermelon juice, muddled mint, lime.',                                                  price: 5.50, available: true,  note: 'Seasonal — available until Sept' , hasHalfFull: false },
  { id: 'd4', categoryId: 'cold',   name: 'Still Water',      description: 'Premium still spring water, 500 ml.',                                                          price: 2.50, available: true                  , hasHalfFull: false },
  { id: 'd5', categoryId: 'cold',   name: 'Sparkling Water',  description: 'Premium sparkling mineral water, 330 ml.',                                                     price: 2.80, available: true                  , hasHalfFull: false },
  { id: 'f1', categoryId: 'food',   name: 'Avocado Toast',    description: 'Smashed avocado, soft-boiled egg, chilli flakes, sourdough.',                                  price: 12.50, available: true, popular: true  , hasHalfFull: false },
  { id: 'f2', categoryId: 'food',   name: 'Bircher Muesli',   description: 'Overnight oats, seasonal fruit compote, toasted almonds, honey.',                              price: 9.80,  available: true                 , hasHalfFull: false },
  { id: 'f3', categoryId: 'food',   name: 'Granola Bowl',     description: 'House granola, Greek yoghurt, berry coulis, puffed quinoa.',                                   price: 10.50, available: true                 , hasHalfFull: false },
  { id: 'f4', categoryId: 'food',   name: 'Salmon Bagel',     description: 'House-cured salmon, whipped cream cheese, capers, dill, red onion.',                           price: 14.00, available: true, popular: true  , hasHalfFull: false },
  { id: 'f5', categoryId: 'food',   name: 'Quiche of the Day',description: 'Ask your server for today\'s selection. Served with seasonal salad.',                          price: 11.50, available: true, note: "Ask barista for today's variety" , hasHalfFull: false },
  { id: 'f6', categoryId: 'food',   name: 'Banana Bread',     description: 'House-baked with walnuts and dark chocolate chips. Served warm.',                              price: 6.50,  available: false                , hasHalfFull: false },
  { id: 'p1', categoryId: 'pastry', name: 'Almond Croissant', description: 'Butter-laminated, almond cream filled, topped with flaked almonds.',                           price: 5.50, available: true,  popular: true  , hasHalfFull: false },
  { id: 'p2', categoryId: 'pastry', name: 'Pain au Chocolat', description: 'Dark chocolate batons in all-butter puff pastry. Baked fresh daily.',                          price: 5.00, available: true                  , hasHalfFull: false },
  { id: 'p3', categoryId: 'pastry', name: 'Kouign-Amann',     description: 'Caramelized Breton pastry. Dense, flaky, sweet, and salty.',                                  price: 5.80, available: true,  popular: true  , hasHalfFull: false },
  { id: 'p4', categoryId: 'pastry', name: 'Financier',        description: 'Brown butter almond cake. Light and nutty. Comes in pairs.',                                   price: 4.80, available: true                  , hasHalfFull: false },
  { id: 'p5', categoryId: 'pastry', name: 'Seasonal Tart',    description: 'Ask your barista for today\'s fruit or cream selection.',                                      price: 6.50, available: true,  note: 'Changes daily' , hasHalfFull: false },
]

export const defaultNotices: Notice[] = [
  { id: 'n1', message: "We're open until 6 pm today — swing by before the evening rush!", type: 'info',    active: true  , hasHalfFull: false },
  { id: 'n2', message: 'Our espresso machine is being serviced. Filter and cold brew only until 10 am.',   type: 'warning', active: false , hasHalfFull: false },
]
