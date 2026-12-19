const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const eslintPluginPrettierRecommended = require("eslint-plugin-prettier/recommended");

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,

  {
    ignores: [".expo/*", "dist/*", "web-build/*", "node_modules/*"],
  },
  {
    rules: {
      "import/no-duplicates": "off",
    },
  },

  // Workaround for React Native Animated API ref usage
  {
    files: [
      "app/product/*.tsx",
      "src/components/AnimatedTitle.tsx",
      "src/components/FlyToBag.tsx",
      "src/components/ProductStack.tsx",
      "src/components/Rise.tsx",
      "src/components/ui.tsx",
      "app/categories.tsx",
    ],
    rules: {
      "react-hooks/refs": "off",
    },
  },

  // Workaround for Date.now() inside the order creation function
  {
    files: ["src/store.tsx"],
    rules: {
      "react-hooks/purity": "off",
    },
  },
]);
