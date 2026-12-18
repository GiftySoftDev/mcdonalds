export const C = {
  bg: "#FFFFFF",
  ink: "#000000",
  yellow: "#FEB60A",
  mute: "#6E6E6E",
  line: "#C9C9C9",
  pill: "#EDEDED",
};

export const F = {
  r: "Inter_400Regular",
  m: "Inter_500Medium",
  s: "Inter_600SemiBold",
  b: "Inter_700Bold",
};

export const shadow = {
  shadowColor: "#000",
  shadowOpacity: 0.16,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 8,
} as const;

export const gbp = (n: number) => `£${n.toFixed(2)}`;

/** The design shows pence smaller than pounds: "£5." + "78" */
export const priceParts = (n: number) => {
  const [pounds, pence] = n.toFixed(2).split(".");
  return { main: `£${pounds}.`, pence };
};
