/**
 * The complete Fish Factory menu, transcribed from the printed menu.
 * Single source of truth for the page, the JSON-LD menu schema and /llms-full.txt.
 * Prices are in Saudi riyals (SAR). `kcal` is the calorie figure printed on the menu.
 */

export type Locale = "ar" | "en";
export type L = Record<Locale, string>;

export type Size = { label: L; price: number };

export type Item = {
  id: string;
  name: L;
  note?: L;
  /** Single price in SAR. Omit when `sizes` or `market` is set. */
  price?: number;
  sizes?: Size[];
  /** Priced at the day's market rate. */
  market?: boolean;
  kcal?: number;
  signature?: boolean;
};

export type Category = {
  id: string;
  title: L;
  image?: string;
  items: Item[];
};

const RED_WHITE: L = { ar: "صوص أحمر أو صوص أبيض", en: "Red or white sauce" };
const S: L = { ar: "صغير", en: "Small" };
const M: L = { ar: "وسط", en: "Medium" };
const LG: L = { ar: "كبير", en: "Large" };

export const MENU: Category[] = [
  {
    id: "appetizers",
    title: { ar: "مقبلات", en: "Appetizers" },
    image: "fattoush",
    items: [
      { id: "hummus", name: { ar: "حمص", en: "Hummus" }, price: 12, kcal: 92 },
      { id: "moutabal", name: { ar: "متبل", en: "Moutabal" }, price: 10, kcal: 94 },
      { id: "fattoush", name: { ar: "فتوش", en: "Fattoush" }, price: 19, kcal: 95 },
      { id: "tabbouleh", name: { ar: "تبولة", en: "Tabbouleh" }, price: 10, kcal: 85 },
      { id: "tahini-salad", name: { ar: "سلطة طحينة", en: "Tahini Salad" }, price: 8, kcal: 90 },
      { id: "vegetable-salad", name: { ar: "سلطة خضروات", en: "Vegetable Salad" }, price: 9, kcal: 95 },
      { id: "arugula-pomegranate", name: { ar: "سلطة جرجير رمان", en: "Arugula & Pomegranate Salad" }, price: 10, kcal: 113 },
      { id: "shrimp-vine-leaves", name: { ar: "ورق عنب روبيان", en: "Shrimp Stuffed Vine Leaves" }, price: 33, kcal: 130 },
      { id: "fish-factory-salad", name: { ar: "سلطة فيش فاكتوري", en: "Fish Factory Salad" }, price: 39, kcal: 142 },
      { id: "shrimp-cocktail", name: { ar: "سلطة سوبر روبيان كوكتيل", en: "Super Shrimp Cocktail Salad" }, price: 30, kcal: 132 },
      { id: "marinated-tomatoes", name: { ar: "طماطم متبلة", en: "Marinated Tomatoes" }, price: 10, kcal: 35 },
      { id: "pickled-eggplant", name: { ar: "باذنجان مخلل", en: "Pickled Eggplant" }, price: 12, kcal: 67 },
      { id: "seasoned-potatoes", name: { ar: "بطاطس متبلة", en: "Seasoned Potatoes" }, price: 10, kcal: 130 },
      { id: "vine-leaves", name: { ar: "ورق عنب", en: "Stuffed Vine Leaves" }, price: 22, kcal: 82 },
    ],
  },
  {
    id: "soup",
    title: { ar: "شوربات", en: "Soup" },
    image: "tom-yum",
    items: [
      {
        id: "seafood-cream-soup",
        name: { ar: "شوربة سي فود كريمة", en: "Seafood Cream Soup" },
        sizes: [
          { label: S, price: 18 },
          { label: M, price: 28 },
          { label: LG, price: 35 },
        ],
        signature: true,
      },
      { id: "tom-yum", name: { ar: "شوربة توم يم", en: "Tom Yum Soup" }, price: 35 },
      { id: "shrimp-soup", name: { ar: "شوربة روبيان", en: "Shrimp Soup" }, price: 38 },
      {
        id: "fish-factory-soup",
        name: { ar: "شوربة سي فود فيش فاكتوري كريمي", en: "Fish Factory Creamy Seafood Soup" },
        sizes: [
          { label: M, price: 39 },
          { label: LG, price: 49 },
        ],
      },
    ],
  },
  {
    id: "rice",
    title: { ar: "أرز", en: "Rice" },
    image: "sayadiyah",
    items: [
      { id: "sayadiyah", name: { ar: "أرز صيادية", en: "Sayadiyah Rice" }, price: 10, kcal: 254 },
      { id: "shrimp-sayadiyah", name: { ar: "أرز صيادية روبيان", en: "Shrimp Sayadiyah Rice" }, price: 29, kcal: 310, signature: true },
      { id: "yellow-rice", name: { ar: "أرز أصفر", en: "Yellow Rice" }, price: 10, kcal: 220 },
      { id: "seafood-biryani", name: { ar: "برياني سي فود", en: "Seafood Biryani" }, price: 39, kcal: 267 },
      { id: "fish-factory-rice", name: { ar: "أرز فيش فاكتوري", en: "Fish Factory Rice" }, price: 44, kcal: 323 },
    ],
  },
  {
    id: "pasta",
    title: { ar: "مكرونات", en: "Pasta" },
    image: "seafood-pasta",
    items: [
      { id: "fish-factory-pasta", name: { ar: "مكرونة فيش فاكتوري", en: "Fish Factory Pasta" }, price: 49, kcal: 370 },
      { id: "shrimp-pasta", name: { ar: "مكرونة روبيان", en: "Shrimp Pasta" }, note: RED_WHITE, price: 39, kcal: 365 },
      { id: "seafood-pasta", name: { ar: "مكرونة سي فود", en: "Seafood Pasta" }, note: RED_WHITE, price: 39, kcal: 365 },
      { id: "chicken-pasta", name: { ar: "مكرونة دجاج", en: "Chicken Pasta" }, note: RED_WHITE, price: 25, kcal: 342 },
      {
        id: "chicken-mushroom-pasta",
        name: { ar: "مكرونة دجاج مشروم صوص كريمي", en: "Creamy Chicken Mushroom Pasta" },
        note: { ar: "فيليه دجاج + ستيك دجاج", en: "Chicken fillet + chicken steak" },
        price: 28,
        kcal: 270,
      },
      {
        id: "chicken-zinger-pasta",
        name: { ar: "مكرونة دجاج خضار مشروم كريمي + زنجر", en: "Chicken Vegetable Pasta + Zinger" },
        note: { ar: "خضار، مشروم، صوص كريمي وزنجر", en: "Vegetables, mushroom, creamy sauce and zinger" },
        price: 35,
        kcal: 342,
      },
      { id: "classic-pasta", name: { ar: "مكرونة كلاسيك", en: "Classic Pasta" }, note: RED_WHITE, price: 15, kcal: 190 },
    ],
  },
  {
    id: "casseroles",
    title: { ar: "طواجن", en: "Casseroles" },
    image: "casserole-red",
    items: [
      { id: "shrimp-casserole", name: { ar: "طاجن روبيان", en: "Shrimp Casserole" }, note: RED_WHITE, price: 59, kcal: 270 },
      { id: "squid-casserole", name: { ar: "طاجن حبار", en: "Squid Casserole" }, note: RED_WHITE, price: 55, kcal: 192 },
      { id: "hammour-casserole", name: { ar: "طاجن فيليه هامور بلدي", en: "Local Hammour Fillet Casserole" }, note: RED_WHITE, price: 49, kcal: 159 },
      { id: "mixed-casserole", name: { ar: "طاجن مشكل روبيان - فيليه - حبار", en: "Mixed Shrimp, Fillet & Squid Casserole" }, price: 59, kcal: 125 },
      {
        id: "super-casserole",
        name: { ar: "طاجن فيش فاكتوري السوبر روبيان - كابوريا", en: "Fish Factory Super Shrimp & Crab Casserole" },
        note: { ar: "الكافيار حسب طرح البحر", en: "Caviar is optional, subject to the catch" },
        price: 119,
        kcal: 298,
        signature: true,
      },
      { id: "crab-casserole", name: { ar: "طاجن كابوريا", en: "Crab Casserole" }, note: { ar: "2 كيلو لحم كابوريا", en: "2 kg crab meat" }, price: 99, kcal: 298 },
    ],
  },
  {
    id: "orders",
    title: { ar: "طلبات", en: "Plates" },
    image: "calamari-rings",
    items: [
      { id: "boneless-crab", name: { ar: "كابوريا مخلية", en: "Boneless Crab" }, note: { ar: "خمس قطع", en: "5 pieces" }, price: 55, kcal: 297 },
      { id: "oysters", name: { ar: "محار", en: "Oysters" }, note: { ar: "7 حبات - خضار سوتيه", en: "7 pieces, sautéed vegetables" }, price: 55, kcal: 260 },
      { id: "dynamite-shrimp", name: { ar: "ديناميت شريمب", en: "Dynamite Shrimp" }, note: { ar: "8 قطع روبيان", en: "8 jumbo shrimp" }, price: 69, kcal: 223, signature: true },
      { id: "grilled-shrimp", name: { ar: "روبيان مشوي", en: "Grilled Shrimp" }, note: { ar: "300 جرام", en: "300 g" }, price: 55, kcal: 232 },
      { id: "fried-shrimp", name: { ar: "روبيان مقلي", en: "Fried Shrimp" }, note: { ar: "300 جرام", en: "300 g" }, price: 50, kcal: 250 },
      {
        id: "hammour-fillet",
        name: { ar: "فيليه هامور بلدي مشوي - مقلي", en: "Local Hammour Fillet, Grilled or Fried" },
        note: { ar: "350 جرام - خضار سوتيه", en: "350 g, sautéed vegetables" },
        price: 49,
        kcal: 190,
      },
      { id: "salmon", name: { ar: "سلمون مع خضار سوتيه", en: "Salmon with Sautéed Vegetables" }, note: { ar: "350 جرام", en: "350 g" }, price: 59, kcal: 280 },
      {
        id: "kingfish-fillet",
        name: { ar: "كنعد فيليه مشوي - مقلي", en: "Kingfish Fillet, Grilled or Fried" },
        note: { ar: "350 جرام - خضار سوتيه - بطاطس", en: "350 g, sautéed vegetables, potatoes" },
        price: 49,
        kcal: 220,
      },
      {
        id: "squid",
        name: { ar: "حبار مشوي - مقلي", en: "Squid, Grilled or Fried" },
        note: { ar: "300 جرام - خضار سوتيه - بطاطس محمرة", en: "300 g, sautéed vegetables, french fries" },
        price: 50,
        kcal: 150,
      },
    ],
  },
  {
    id: "mix-grill",
    title: { ar: "مكس جريل", en: "Mix Grill" },
    image: "grilled-shrimp",
    items: [
      {
        id: "mix-grill-medium",
        name: { ar: "مكس جريل وسط", en: "Mix Grill, Medium" },
        note: {
          ar: "3 قباقب مخلية - 3 محار مخلي - 9 حبات روبيان مشوي - شريحة فيليه فرش - أصابع الحبار المقلية",
          en: "3 boneless crabs, 3 boneless oysters, 9 grilled shrimp, a fresh fillet slice, fried squid fingers",
        },
        price: 105,
        kcal: 297,
      },
      {
        id: "mix-grill-large",
        name: { ar: "مكس جريل كبير", en: "Mix Grill, Large" },
        note: {
          ar: "4 قباقب مخلية - 4 محار مخلي - 12 حبة روبيان مشوي - شريحة فيليه فرش - أصابع الحبار المقلية",
          en: "4 boneless crabs, 4 boneless oysters, 12 grilled shrimp, a fresh fillet slice, fried squid fingers",
        },
        price: 119,
        kcal: 317,
        signature: true,
      },
    ],
  },
  {
    id: "meals",
    title: { ar: "وجبات", en: "Meals" },
    image: "kingfish-meal",
    items: [
      {
        id: "shrimp-meal",
        name: { ar: "وجبة الروبيان 7 حبات", en: "Shrimp Meal, 7 pieces" },
        note: { ar: "تقدم مع أرز - شوربة - سلطة خضراء", en: "Served with rice, soup and green salad" },
        price: 79,
        kcal: 900,
      },
      { id: "salmon-meal", name: { ar: "وجبة السلمون", en: "Salmon Meal" }, note: { ar: "شريحة سلمون - سلطة خضراء", en: "Salmon steak, green salad" }, price: 85, kcal: 885 },
      { id: "kingfish-meal", name: { ar: "وجبة كنعد", en: "Kingfish Meal" }, note: { ar: "شريحة كنعد - سلطة خضراء", en: "Kingfish steak, green salad" }, price: 65, kcal: 870 },
      { id: "fillet-meal", name: { ar: "وجبة فيليه", en: "Fillet Meal" }, note: { ar: "شريحة فيليه - سلطة خضراء", en: "Fillet slice, green salad" }, price: 65, kcal: 775 },
      { id: "denis-meal", name: { ar: "وجبة دنيس", en: "Denis Fish Meal" }, note: { ar: "سمكة - سلطة خضراء", en: "Whole fish, green salad" }, price: 70, kcal: 900 },
    ],
  },
  {
    id: "fish",
    title: { ar: "الأسماك", en: "Fish & Seafood" },
    image: "fish-tray",
    items: [
      { id: "lobster", name: { ar: "استاكوزا", en: "Lobster" }, price: 289, signature: true },
      { id: "large-shrimp", name: { ar: "روبيان كبير", en: "Large Shrimp" }, price: 160 },
      { id: "jumbo-shrimp", name: { ar: "روبيان جامبو", en: "Jumbo Shrimp" }, price: 220 },
      { id: "hammour", name: { ar: "هامور مشوي - مقلي", en: "Hammour, Grilled or Fried" }, market: true },
      { id: "nagel", name: { ar: "ناجل مشوي - مقلي", en: "Nagel, Grilled or Fried" }, market: true },
      { id: "sheri", name: { ar: "شعور", en: "Sheri" }, market: true },
      { id: "denis", name: { ar: "دنيس", en: "Denis" }, market: true },
      { id: "zubaidi", name: { ar: "زبيدي", en: "Zubaidi" }, market: true },
      { id: "tilapia", name: { ar: "بلطي", en: "Tilapia" }, market: true },
      { id: "sultan-ibrahim", name: { ar: "سلطان إبراهيم", en: "Sultan Ibrahim" }, market: true },
      { id: "karos", name: { ar: "قاروص", en: "Karos" }, market: true },
      { id: "bouri", name: { ar: "بوري", en: "Bouri" }, market: true },
      { id: "pigeon", name: { ar: "حمام عربي", en: "Arabic Pigeon" }, market: true },
    ],
  },
  {
    id: "cold-drinks",
    title: { ar: "مشروبات باردة", en: "Cold Drinks" },
    image: "lemon-mint",
    items: [
      { id: "lemon-mint", name: { ar: "ليمون نعناع", en: "Lemon Mint" }, price: 12, kcal: 17, signature: true },
      { id: "creamy-lemon-mint", name: { ar: "ليمون نعناع كريمي", en: "Creamy Lemon Mint" }, price: 22, kcal: 17 },
      { id: "orange", name: { ar: "عصير برتقال", en: "Orange Juice" }, price: 18, kcal: 45 },
      { id: "guava", name: { ar: "عصير جوافة", en: "Guava Juice" }, price: 12, kcal: 57 },
      { id: "pomegranate", name: { ar: "عصير رمان", en: "Pomegranate Juice" }, price: 15, kcal: 150 },
      { id: "mango", name: { ar: "عصير مانجو", en: "Mango Juice" }, price: 18, kcal: 195 },
      { id: "banana-milk", name: { ar: "موز بالحليب", en: "Banana with Milk" }, price: 10, kcal: 160 },
      { id: "strawberry", name: { ar: "عصير فراولة", en: "Strawberry Juice" }, price: 12, kcal: 53 },
      { id: "yogurt-honey", name: { ar: "زبادي بالعسل", en: "Yogurt with Honey" }, price: 9, kcal: 94 },
      { id: "yogurt-fruits", name: { ar: "زبادي بالفواكه", en: "Yogurt with Fruits" }, price: 15, kcal: 150 },
      {
        id: "pineapple",
        name: { ar: "عصير أناناس", en: "Pineapple Juice" },
        sizes: [
          { label: { ar: "كأس", en: "Glass" }, price: 14 },
          { label: { ar: "في الأناناسة", en: "In the pineapple" }, price: 22 },
        ],
        kcal: 159,
      },
      { id: "avocado", name: { ar: "عصير أفوكادو", en: "Avocado Juice" }, price: 15, kcal: 240 },
      { id: "vega", name: { ar: "فيجا فيش فاكتوري", en: "Vega Fish Factory" }, price: 20, kcal: 159 },
      { id: "smoothie-milkshake", name: { ar: "سموزي ميلك شيك", en: "Smoothie Milkshake" }, price: 15, kcal: 368 },
    ],
  },
  {
    id: "hot-drinks",
    title: { ar: "مشروبات ساخنة", en: "Hot Drinks" },
    items: [
      { id: "black-tea", name: { ar: "شاي أحمر", en: "Black Tea" }, price: 4 },
      { id: "green-tea", name: { ar: "شاي أخضر", en: "Green Tea" }, price: 4 },
      { id: "turkish-coffee", name: { ar: "قهوة تركي", en: "Turkish Coffee" }, price: 8 },
      { id: "mint", name: { ar: "نعناع", en: "Mint Tea" }, price: 4 },
      { id: "anise", name: { ar: "ينسون", en: "Anise" }, price: 4 },
      { id: "hibiscus", name: { ar: "كركديه", en: "Hibiscus" }, price: 12 },
    ],
  },
  {
    id: "dessert",
    title: { ar: "الحلا", en: "Dessert" },
    image: "omm-ali",
    items: [
      { id: "om-ali", name: { ar: "أم علي", en: "Om Ali" }, price: 22, kcal: 167 },
      { id: "rice-pudding", name: { ar: "أرز بالحليب", en: "Rice Pudding" }, price: 7, kcal: 207 },
      { id: "mango-kunafa", name: { ar: "كنافة بالمانجو", en: "Mango Kunafa" }, price: 25, kcal: 500 },
      { id: "cream-kunafa", name: { ar: "كنافة بالقشطة", en: "Cream Kunafa" }, price: 7, kcal: 345 },
      {
        id: "sauce-kunafa",
        name: { ar: "كنافة بالصوص", en: "Sauce Kunafa" },
        note: { ar: "لوتس - فستق - نوتيلا - كندر", en: "Lotus, pistachio, Nutella or Kinder" },
        price: 17,
        kcal: 345,
      },
    ],
  },
];

export const ITEM_COUNT = MENU.reduce((n, c) => n + c.items.length, 0);
export const MARKET_COUNT = MENU.find((c) => c.id === "fish")!.items.length;
export const COLD_DRINK_COUNT = MENU.find((c) => c.id === "cold-drinks")!.items.length;

export function lowestPrice(item: Item): number | undefined {
  if (item.price != null) return item.price;
  if (item.sizes?.length) return Math.min(...item.sizes.map((s) => s.price));
  return undefined;
}

export const PRICE_RANGE = (() => {
  const all = MENU.flatMap((c) => c.items.flatMap((i) => (i.sizes ? i.sizes.map((s) => s.price) : i.price != null ? [i.price] : [])));
  return { min: Math.min(...all), max: Math.max(...all) };
})();
