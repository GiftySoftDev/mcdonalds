import { metaOf, type Meta } from "./imageFit";

export type CategoryId = "burgers" | "drinks";
export type SizeId = "small" | "medium" | "large";

export interface Product {
  id: string;
  category: CategoryId;
  /** Big first line of the heading, e.g. "Caramel" */
  title: string;
  /** Small second line, e.g. "Machiato" */
  subtitle: string;
  price: number;
  /** Transparent WebP, built by scripts/optimize_assets.py */
  image: number;
  /** Where the visible pixels are inside the image (see imageFit.ts) */
  meta: Meta;
}

export const images = {
  splash: require("../assets/img/splash-burger.webp") as number,
  exploded: require("../assets/img/chicken-burger1.webp") as number,
};

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "burgers", label: "Burgers" },
  { id: "drinks", label: "Drinks" },
];

/** `scale` is relative to the medium size (large is about 1.3x) */
export const SIZES: { id: SizeId; label: string; scale: number }[] = [
  { id: "small", label: "Small", scale: 0.6 },
  { id: "medium", label: "Medium", scale: 1 },
  { id: "large", label: "Large", scale: 1.3 },
];

export const EXTRAS = [
  { id: "cheese", label: "Extra cheese", price: 0.5 },
  { id: "patty", label: "Extra patty", price: 1.5 },
  { id: "bacon", label: "Add bacon", price: 1 },
  { id: "onion", label: "No onions", price: 0 },
  { id: "lettuce", label: "No lettuce", price: 0 },
];

/**
 * The first item of each category is the one at the front of the stack. The next two sit behind it,
 * so keep the order if you want the cascade to look the same.
 */
export const products: Product[] = [
  // Burgers
  {
    id: "chicken-burger",
    category: "burgers",
    title: "Chicken",
    subtitle: "Burger",
    price: 9.49,
    image: require("../assets/img/chicken-burger.webp"),
    meta: metaOf("chicken-burger"),
  },
  {
    id: "veggies-burger",
    category: "burgers",
    title: "Veggies",
    subtitle: "Burger",
    price: 13.49,
    image: require("../assets/img/veggies-burger.webp"),
    meta: metaOf("veggies-burger"),
  },
  {
    id: "meaty-burger",
    category: "burgers",
    title: "Meaty",
    subtitle: "Burger",
    price: 8.49,
    image: require("../assets/img/meaty-burger.webp"),
    meta: metaOf("meaty-burger"),
  },
  {
    id: "cheese-burger",
    category: "burgers",
    title: "Cheese",
    subtitle: "Burger",
    price: 13.49,
    image: require("../assets/img/cheese-burger.webp"),
    meta: metaOf("cheese-burger"),
  },
  {
    id: "mixed-veggies-burger",
    category: "burgers",
    title: "Mixed Veggies",
    subtitle: "Burger",
    price: 11.49,
    image: require("../assets/img/mixedveggies-burger.webp"),
    meta: metaOf("mixedveggies-burger"),
  },
  {
    id: "plumpy-burger",
    category: "burgers",
    title: "Plumpy",
    subtitle: "Burger",
    price: 10.99,
    image: require("../assets/img/plumpy-burger.webp"),
    meta: metaOf("plumpy-burger"),
  },

  // Drinks
  {
    id: "caramel-machiato",
    category: "drinks",
    title: "Caramel",
    subtitle: "Machiato",
    price: 5.78,
    image: require("../assets/img/caramel-machiato.webp"),
    meta: metaOf("caramel-machiato"),
  },
  {
    id: "peanut-butter-milkshake",
    category: "drinks",
    title: "Peanut Butter",
    subtitle: "Milkshake",
    price: 9.49,
    image: require("../assets/img/peanutbutter-milkshake.webp"),
    meta: metaOf("peanutbutter-milkshake"),
  },
  {
    id: "salted-caramel-milkshake",
    category: "drinks",
    title: "Salted Caramel",
    subtitle: "Milkshake",
    price: 12.49,
    image: require("../assets/img/saltedcaramel-milkshake.webp"),
    meta: metaOf("saltedcaramel-milkshake"),
  },
  {
    id: "banana-milkshake",
    category: "drinks",
    title: "Banana",
    subtitle: "Milkshake",
    price: 5.78,
    image: require("../assets/img/banana-milkshake.webp"),
    meta: metaOf("banana-milkshake"),
  },
  {
    id: "chocolate-milkshake",
    category: "drinks",
    title: "Chocolate",
    subtitle: "Milkshake",
    price: 11.49,
    image: require("../assets/img/chocolate-milkshake.webp"),
    meta: metaOf("chocolate-milkshake"),
  },
  {
    id: "strawberry-milkshake",
    category: "drinks",
    title: "strawberry",
    subtitle: "Milkshake",
    price: 7.2,
    image: require("../assets/img/strawberry-milkshake.webp"),
    meta: metaOf("strawberry-milkshake"),
  },
  {
    id: "brownie-island-milkshake",
    category: "drinks",
    title: "Brownie Island",
    subtitle: "Milkshake",
    price: 13.49,
    image: require("../assets/img/brownieisland-milkshake.webp"),
    meta: metaOf("brownieisland-milkshake"),
  },
  {
    id: "classic-coffee",
    category: "drinks",
    title: "Classic",
    subtitle: "Coffee",
    price: 2.99,
    image: require("../assets/img/coffeedrinks-coffee.webp"),
    meta: metaOf("coffeedrinks-coffee"),
  },
];

/**
 * Cards on the Menu screen. Tapping one opens the product stack (/menu) on `category`, starting
 * at the product with id `start`. `imgH` is how tall the picture is drawn (it overlaps the card).
 */
export interface MenuCard {
  id: string;
  title: string;
  subtitle: string;
  category: CategoryId;
  start: string;
  image: number;
  meta: Meta;
  imgH: number;
}

const pick = (id: string) => products.find((p) => p.id === id)!;

export const MENU_CARDS: MenuCard[] = [
  {
    id: "milkshake",
    title: "Milkshake",
    subtitle: "20 Cups of different flavours",
    category: "drinks",
    start: "salted-caramel-milkshake",
    image: pick("salted-caramel-milkshake").image,
    meta: pick("salted-caramel-milkshake").meta,
    imgH: 205,
  },
  {
    id: "chicken-burger",
    title: "Chicken Burger",
    subtitle: "20 sets of different flavours",
    category: "burgers",
    start: "chicken-burger",
    image: images.exploded,
    meta: metaOf("chicken-burger1"),
    imgH: 150,
  },
  {
    id: "chocolate-drinks",
    title: "Chocolate Drinks",
    subtitle: "20 Cups of different flavours",
    category: "drinks",
    start: "caramel-machiato",
    image: pick("caramel-machiato").image,
    meta: pick("caramel-machiato").meta,
    imgH: 160,
  },
  {
    id: "coffee-drinks",
    title: "Coffee Drinks",
    subtitle: "20 Cups of different flavours",
    category: "drinks",
    start: "classic-coffee",
    image: pick("classic-coffee").image,
    meta: pick("classic-coffee").meta,
    imgH: 150,
  },
];

export const byCategory = (c: CategoryId) => products.filter((p) => p.category === c);
export const getProduct = (id?: string) => products.find((p) => p.id === id);
