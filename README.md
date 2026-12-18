# McDonalds

A food ordering app for burgers and drinks, built with Expo and React Native. It runs on iOS, Android and the web. On a desktop browser the app is shown inside a phone frame. On a phone or a small window it fills the screen.

There is no backend. The menu lives in the code, and the bag, saved products, orders and read updates are stored on the device.

**Design:** [Figma](https://www.figma.com/design/jwxk9h87JHpPQMONhpUeij/McDonald-App-Prototype--Community-?node-id=0-1&t=Gly0E8BkAiOwuOSg-0)

## Screens

| Screen        | Route           | What it does                                                                                                 |
| ------------- | --------------- | ------------------------------------------------------------------------------------------------------------ |
| Splash        | `/`             | Shows for a moment, then opens the Menu screen. Tap to skip.                                                 |
| Home          | `/home`         | Offer banner, quick links to Burgers and Drinks, popular products, and a shortcut to reorder the last order. |
| Orders        | `/orders`       | Past orders with a status, the items in each one and a Reorder button.                                       |
| Saved         | `/saved`        | Products saved with the heart. Remove them or add them to the bag from here.                                 |
| Updates       | `/updates`      | Offers and order updates. Unread ones have a dot, and the Update tab shows the count.                        |
| Menu          | `/categories`   | Four category cards. Each one opens the product stack on that category.                                      |
| Product stack | `/menu`         | Scrollable stack of products with the name and price above it.                                               |
| Product       | `/product/[id]` | Size, hot or iced, extras, heart and add to bag.                                                             |
| Bag           | `/cart`         | Quantities, total and checkout. Checkout saves the order.                                                    |

The bottom tab bar (Home, Orders, Saved, Update, Menu) appears on the five tab screens.

## Running it

You need Node and npm. The app was built and tested on Node 22.

```bash
npm install
npm start
```

Then press `w` for the web version, `i` for the iOS simulator or `a` for Android.

Other scripts:

| Command             | What it does                                        |
| ------------------- | --------------------------------------------------- |
| `npm run web`       | Starts the web version.                             |
| `npm run build:web` | Exports the web build to `dist/`.                   |
| `npm run typecheck` | Runs the TypeScript compiler without writing files. |

## Project structure

```
app/                      Screens. Each file is a route (Expo Router).
  _layout.tsx             Fonts, image preloading, store, phone frame, stack
  index.tsx               Splash
  home.tsx  orders.tsx  saved.tsx  updates.tsx  categories.tsx
  menu.tsx                Product stack
  product/[id].tsx        Product page
  cart.tsx                Bag and checkout
src/
  data.ts                 Products, sizes, extras and the Menu cards
  store.tsx               Bag, saved, orders and read state, saved to the device
  notifications.ts        Builds the Updates feed and works out order status
  format.ts               Text helpers for lines and times
  theme.ts                Colours, fonts, shadow, price formatting
  imageFit.ts             Draws a product by its visible pixels
  imageMeta.json          Where the visible pixels are in each image
  transitions.ts          The dissolve used between screens
  components/
    ProductStack.tsx      The cascading product hero
    AnimatedTitle.tsx     Name, subtitle and price that animate between products
    FlyToBag.tsx          The product that flies into the bag icon
    BottomNav.tsx         Tab bar
    IconifyIcon.tsx       Draws Iconify icons with react-native-svg
    Rise.tsx              Slide up and fade in, one after another
    EmptyState.tsx        Message for screens with nothing in them yet
    PhoneFrame.tsx        Desktop phone frame and viewport sizing
    ui.tsx                Header, add button, heart, icons, ground shadow
assets/                   Images and icons (the Inter font comes from @expo-google-fonts/inter)
scripts/optimize_assets.py  Builds the WebP images from the original PNGs
```

## How some of it works

**Product stack.** `ProductStack` keeps one animated value, `pos`, for the product at the front. Every product works out its size, position and opacity from its distance to `pos`. Dragging, flicking and the settle animation all move that one value.

The list loops. `pos` is never clamped, and each product wraps its distance into the list length, so scrolling past the last product brings the first one forward.

Scrolling works with the mouse wheel, a trackpad and vertical or sideways swipes. One wheel notch or one flick moves one product.

**Heading animation.** The name and subtitle start small in the top right corner of their container and grow into place. The price rolls up or down depending on the scroll direction.

**Add to bag.** The `+` button adds the product. After that it turns into `-`, the quantity and `+`. `-` at 1 removes the product. A copy of the product flies into the bag icon each time something is added.

**Icons.** The tab bar and the new screens use Iconify, through the `@iconify-icons/lucide` package. The icon data is bundled, so nothing is fetched at runtime. To use another icon, import it and pass it to `IconifyIcon`:

```tsx
import tag from "@iconify-icons/lucide/tag";

<IconifyIcon icon={tag} size={24} stroke={1.5} />;
```

**Saved data.** The store writes to AsyncStorage under these keys: `mcd:bag`, `mcd:saved`, `mcd:orders` and `mcd:read`. Clear them to reset the app.

## Changing the content

**Add a product.** Add an entry to `products` in `src/data.ts`. Put the image in `assets/img/` and run `scripts/optimize_assets.py` if you start from a PNG. The first three items of a category are the ones that show in the stack when it opens, so keep the order you want them in.

**Change the Menu cards.** Edit `MENU_CARDS` in `src/data.ts`. Each card names a category and the product the stack starts on.

**Change the offers.** The announcements in the Updates screen are the `ANNOUNCEMENTS` list in `src/notifications.ts`. They are sample text. Replace them with your own.

## Things to know

- Order status is worked out from the time since checkout (preparing for 3 minutes, ready to collect until 15 minutes, then completed). There is no kitchen behind it. Replace `orderStatus` in `src/notifications.ts` when there is a backend.
- Payment is not part of the app. Checkout only records the order.
- The splash opens on the Menu screen. To open Home instead, change the two `router.replace("/categories")` calls in `app/index.tsx`.
- Screen changes use a short fade. Change it in `src/transitions.ts`.
