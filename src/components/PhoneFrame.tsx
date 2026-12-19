import { LinearGradient } from "expo-linear-gradient";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Platform, Text, useWindowDimensions, View } from "react-native";
import {
  SafeAreaFrameContext,
  SafeAreaInsetsContext,
} from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";
import { C, F } from "../theme";

/** Logical size of the "screen" inside the frame (iPhone 15 Pro Max) */
const SCREEN = { width: 430, height: 852 };
/** Safe-area insets that the frame's status bar and home indicator take up */
const INSETS = { top: 59, bottom: 20, left: 0, right: 0 };
const BEZEL = 14;
const OUTER = {
  width: SCREEN.width + BEZEL * 2,
  height: SCREEN.height + BEZEL * 2,
};
const PAGE_BG = "#262626";
/** Below these browser sizes (real phones, small windows) the app fills the page without a frame */
const MIN_W = 500;
const MIN_H = 560;

const ViewportContext = createContext<{ width: number; height: number } | null>(null);

/** Size of the area the app draws in: the framed screen on desktop, the window everywhere else. */
export const useViewport = () => {
  const framed = useContext(ViewportContext);
  const win = useWindowDimensions();
  return framed ?? win;
};

/**
 * Mobile browsers size `height: 100%` (and `100vh`) to the page *behind* their toolbars, so the
 * bottom of the app (tab bar, Buy Now) ends up hidden under Safari's/Chrome's bottom panel.
 * Pinning the root to the viewport with `position: fixed` + `100dvh` keeps it inside the part of
 * the screen that is actually visible, and it follows the toolbars as they show and hide.
 */
const ROOT_CSS = `
html, body { height: 100%; margin: 0; overflow: hidden; overscroll-behavior: none; }
#root { position: fixed; top: 0; left: 0; right: 0; bottom: 0; height: 100%; height: 100dvh; }
`;

const Clock = () => {
  const fmt = () => {
    const d = new Date();
    return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`;
  };
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <Text
      style={{
        fontFamily: F.s,
        fontSize: 17,
        color: "#000",
        letterSpacing: -0.2,
      }}
    >
      {t}
    </Text>
  );
};

const StatusIcons = () => (
  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
    <Svg width={18} height={12} viewBox="0 0 18 12">
      {[4, 6.5, 9, 12].map((h, i) => (
        <Rect key={i} x={i * 5} y={12 - h} width={3} height={h} rx={0.9} fill="#000" />
      ))}
    </Svg>
    <Svg width={17} height={12} viewBox="0 0 17 12" fill="none">
      <Path
        d="M1.4 4.2a10 10 0 0 1 14.2 0"
        stroke="#000"
        strokeWidth={1.9}
        strokeLinecap="round"
      />
      <Path
        d="M4 7a6.3 6.3 0 0 1 9 0"
        stroke="#000"
        strokeWidth={1.9}
        strokeLinecap="round"
      />
      <Path d="M8.5 11.6 6.4 9.2a3 3 0 0 1 4.2 0Z" fill="#000" />
    </Svg>
    <Svg width={27} height={13} viewBox="0 0 27 13">
      <Rect
        x={0.5}
        y={0.5}
        width={23}
        height={12}
        rx={3.6}
        fill="none"
        stroke="#000"
        opacity={0.4}
      />
      <Rect x={2} y={2} width={20} height={9} rx={2.4} fill="#000" />
      <Path d="M25 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2Z" fill="#000" opacity={0.45} />
    </Svg>
  </View>
);

const Chrome = () => (
  <View
    pointerEvents="none"
    style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 100 }}
  >
    <View
      style={{
        position: "absolute",
        top: 11,
        left: 0,
        right: 0,
        height: 37,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <View style={{ width: 134, alignItems: "center" }}>
        <Clock />
      </View>
      <View style={{ width: 134, alignItems: "center" }}>
        <StatusIcons />
      </View>
    </View>
    <View
      style={{
        position: "absolute",
        top: 11,
        left: (SCREEN.width - 125) / 2,
        width: 125,
        height: 37,
        borderRadius: 19,
        backgroundColor: "#000",
      }}
    >
      <View
        style={{
          position: "absolute",
          right: 14,
          top: 13,
          width: 11,
          height: 11,
          borderRadius: 6,
          backgroundColor: "#0c0d18",
        }}
      />
    </View>
  </View>
);

const HomeIndicator = () => (
  <View
    pointerEvents="none"
    style={{
      position: "absolute",
      bottom: 7,
      alignSelf: "center",
      width: 134,
      height: 5,
      borderRadius: 999,
      backgroundColor: "#000",
      zIndex: 101,
    }}
  />
);

/** Metal side buttons: [side, top, height] */
const BUTTONS = [
  ["left", 157, 34],
  ["left", 217, 58],
  ["left", 294, 61],
  ["right", 260, 95],
] as const;
const METAL = ["#CFC9BC", "#8F8A80", "#B9B3A7", "#7B766C"] as const;

export const PhoneFrame = ({ children }: { children: ReactNode }) => {
  const win = useWindowDimensions();
  const web = Platform.OS === "web";
  const framed = web && win.width >= MIN_W && win.height >= MIN_H;

  useEffect(() => {
    if (!web || document.getElementById("haven-viewport")) return;
    const style = document.createElement("style");
    style.id = "haven-viewport";
    style.textContent = ROOT_CSS;
    document.head.appendChild(style);
  }, [web]);

  // The page itself must never scroll; only content inside the phone does
  useEffect(() => {
    if (!web) return;
    const { documentElement: html, body } = document;
    const prev = [html.style.overflow, body.style.overflow, body.style.backgroundColor];
    html.style.overflow = body.style.overflow = "hidden";
    body.style.backgroundColor = framed ? PAGE_BG : prev[2];
    return () => {
      [html.style.overflow, body.style.overflow, body.style.backgroundColor] = prev;
    };
  }, [web, framed]);

  if (!framed) {
    return (
      <View style={{ flex: 1, backgroundColor: "#E5E5E5" }}>
        <View
          style={{
            flex: 1,
            minHeight: 0,
            width: "100%",
            maxWidth: 500,
            alignSelf: "center",
            backgroundColor: C.bg,
          }}
        >
          {children}
        </View>
      </View>
    );
  }

  const margin = Math.max(16, win.height * 0.04);
  const scale = Math.min(
    1.25,
    (win.height - margin * 2) / OUTER.height,
    (win.width - 32) / OUTER.width,
  );
  return (
    <View
      style={{
        height: win.height,
        backgroundColor: PAGE_BG,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          position: "absolute",
          left: (win.width - OUTER.width) / 2,
          top: (win.height - OUTER.height) / 2,
          width: OUTER.width,
          height: OUTER.height,
          transform: [{ scale }],
        }}
      >
        {BUTTONS.map(([side, top, height]) => (
          <View
            key={top}
            style={{
              position: "absolute",
              [side]: -3,
              top,
              width: 4,
              height,
              borderRadius: 2,
              backgroundColor: "#8A857B",
            }}
          />
        ))}
        <LinearGradient
          colors={METAL}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ flex: 1, borderRadius: 62, padding: 4 }}
        >
          <View
            style={{
              flex: 1,
              borderRadius: 59,
              backgroundColor: "#050505",
              padding: BEZEL - 3,
            }}
          >
            <View
              style={{
                flex: 1,
                borderRadius: 48,
                overflow: "hidden",
                backgroundColor: C.bg,
              }}
            >
              <ViewportContext.Provider value={SCREEN}>
                <SafeAreaFrameContext.Provider value={{ x: 0, y: 0, ...SCREEN }}>
                  <SafeAreaInsetsContext.Provider value={INSETS}>
                    <View style={{ flex: 1 }}>{children}</View>
                  </SafeAreaInsetsContext.Provider>
                </SafeAreaFrameContext.Provider>
              </ViewportContext.Provider>
              <Chrome />
              <HomeIndicator />
            </View>
          </View>
        </LinearGradient>
      </View>
    </View>
  );
};
