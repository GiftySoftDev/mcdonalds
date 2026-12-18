import { Asset } from "expo-asset";
import { images, products } from "./data";

const withTimeout = (work: Promise<unknown>, ms: number) =>
  Promise.race([work, new Promise((resolve) => setTimeout(resolve, ms))]);

/** Downloads every image up front, but never holds the app for more than 3 seconds. */
export const preloadAssets = () =>
  withTimeout(
    Asset.loadAsync([...Object.values(images), ...products.map((p) => p.image)]),
    3000,
  );
