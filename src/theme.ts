import { createTheme } from "@mui/material/styles";
import type { PaletteMode } from "@mui/material/styles";

/**
 * 표면 계단.
 *
 * 다크 저휘도 구간에서는 WCAG 명암비가 압축돼 배경끼리의 수치를 올리는 데 한계가 있다.
 * 그래서 계층은 테두리가 만든다 (border/raised 1.6 안팎 유지).
 */
declare module "@mui/material/styles" {
  interface Palette {
    surface: {
      /** 페이지 바닥 */
      base: string;
      /** 카드·패널 */
      raised: string;
      /** 팝오버·툴팁·선택된 컨트롤 */
      overlay: string;
      /** 기본 경계선 */
      border: string;
      /** 강조 경계선. 선택 상태나 표 머리글 아래처럼 구분이 더 필요한 자리 */
      borderStrong: string;
    };
    chart: ChartPalette;
  }
  interface PaletteOptions {
    surface?: Palette["surface"];
    chart?: ChartPalette;
  }
}

type ChartPalette = {
  weight: { main: string; light: string; dark: string };
  /** 날씨 뷰 — 기온 밴드·지면온도 선은 한 영역에 겹치므로 서로 구분되게 검증했다 (dataviz validate_palette) */
  weather: { rain: string; temperature: string; ground: string };
  price: { main: string; light: string; dark: string };
  /** 대형 산불 표식 — 공판량(초록)·단가(송이색)와 겹치지 않는 주홍 */
  fire: string;
  up: string;
  down: string;
  grade1: string;
  grade2: string;
  grade3Stopped: string;
  grade3Estimated: string;
  gradeBelow: string;
  mixedGrade: string;
};

/**
 * 색상 토큰.
 *
 * 1. 표면·테두리·글자는 무채색이다. 초록 기운을 깔았던 솔숲 팔레트는 화면 전체가
 *    물든 듯 보여 걷어냈다. 색은 뜻이 있는 자리에만 쓴다.
 * 2. 증감은 국내 주식 시세처럼 상승 빨강, 하락 파랑이다.
 * 3. 분석 차트에서 물량은 초록, 단가는 송이색으로 역할을 고정한다.
 * 4. 등급 색은 색조와 함께 명도도 벌린다. 2등품 파랑과 3등품(개산품) 보라는
 *    명도가 비슷하면 적록색약에서 같은 색으로 보인다.
 *
 * accent(송이 갓 적갈색)는 경북 지역색(H28)과 겹치지 않게 H16 부근에 둔다.
 */
const COLOR_TOKENS = {
  light: {
    /** 라이트에서는 카드가 바닥보다 밝아야 떠 보인다 */
    base: "#F5F5F6",
    raised: "#FFFFFF",
    overlay: "#FFFFFF",
    border: "#E3E4E6",
    borderStrong: "#C4C7CB",
    foreground: "#17181A",
    muted: "#5C6066",
    subtle: "#82868C",
    primary: "#0F6B45",
    primaryDim: "#0A4F33",
    accent: "#A7401B",
    up: "#D0281C",
    down: "#1D64D8",
    weightLight: "#7CC7A2",
    weightDark: "#0A4F33",
    price: "#6B4226",
    priceLight: "#B8957C",
    priceDark: "#4A2C18",
    grade1: "#17965F",
    grade2: "#1D50C4",
    grade3Stopped: "#C07A00",
    grade3Estimated: "#A964EC",
    gradeBelow: "#C5322B",
    mixedGrade: "#7D8983",
  },
  dark: {
    base: "#0E0F10",
    raised: "#17181A",
    overlay: "#232528",
    border: "#383B3F",
    borderStrong: "#565A60",
    foreground: "#F2F3F4",
    muted: "#A6AAB0",
    subtle: "#7B8087",
    primary: "#52CC93",
    primaryDim: "#2B8A60",
    accent: "#E07A52",
    up: "#FF6B62",
    down: "#5B9DFF",
    weightLight: "#93E3BD",
    weightDark: "#2B8A60",
    price: "#F2DFC0",
    priceLight: "#FBF0DC",
    priceDark: "#CDB48C",
    grade1: "#52CC93",
    grade2: "#4C90FA",
    grade3Stopped: "#F5B52E",
    grade3Estimated: "#D5B5FF",
    gradeBelow: "#F7736A",
    mixedGrade: "#84958D",
  },
} as const;

/** 공통 타이포그래피 설정 */
const commonTypography = {
  fontFamily: [
    '"Pretendard Variable"',
    '"Pretendard"',
    '"Noto Sans KR"',
    "-apple-system",
    "BlinkMacSystemFont",
    "system-ui",
    "Roboto",
    '"Helvetica Neue"',
    "Arial",
    "sans-serif",
  ].join(","),
  h1: { fontWeight: 700 },
  h2: { fontWeight: 600 },
  h3: { fontWeight: 600 },
  h4: { fontWeight: 500 },
  h5: { fontWeight: 500 },
  h6: { fontWeight: 500 },
  subtitle1: { fontWeight: 400 },
  subtitle2: { fontWeight: 500 },
  body1: { fontWeight: 400 },
  body2: { fontWeight: 400 },
  button: { fontWeight: 500, textTransform: "none" as const },
  caption: { fontWeight: 400 },
  overline: { fontWeight: 400 },
};

/** 차트 역할 색 — 물량은 솔 초록, 단가는 송이색 */
const chartPalette = (
  tokens: (typeof COLOR_TOKENS)["light" | "dark"],
  isLight: boolean
): ChartPalette => ({
  weight: {
    main: tokens.primary,
    light: tokens.weightLight,
    dark: tokens.weightDark,
  },
  price: {
    main: tokens.price,
    light: tokens.priceLight,
    dark: tokens.priceDark,
  },
  weather: isLight
    ? { rain: "#0B7FB0", temperature: "#BA7308", ground: "#1450D2" }
    : { rain: "#1C97C4", temperature: "#C08419", ground: "#6A8FE8" },
  fire: isLight ? "#C2410C" : "#F07A4A",
  up: tokens.up,
  down: tokens.down,
  grade1: tokens.grade1,
  grade2: tokens.grade2,
  grade3Stopped: tokens.grade3Stopped,
  grade3Estimated: tokens.grade3Estimated,
  gradeBelow: tokens.gradeBelow,
  mixedGrade: tokens.mixedGrade,
});

/** 테마 생성 함수 */
export const createAppTheme = (mode: PaletteMode) => {
  const isLight = mode === "light";
  const tokens = isLight ? COLOR_TOKENS.light : COLOR_TOKENS.dark;

  return createTheme({
    palette: {
      mode,
      primary: {
        main: tokens.primary,
        dark: tokens.primaryDim,
        /** 초록 위에 얹는 글자. 다크는 바닥색, 라이트는 흰색이 대비가 크다 */
        contrastText: isLight ? "#FFFFFF" : tokens.base,
      },
      secondary: { main: tokens.accent },
      surface: {
        base: tokens.base,
        raised: tokens.raised,
        overlay: tokens.overlay,
        border: tokens.border,
        borderStrong: tokens.borderStrong,
      },
      chart: chartPalette(tokens, isLight),
      background: {
        default: tokens.base,
        paper: tokens.raised,
      },
      text: {
        primary: tokens.foreground,
        secondary: tokens.muted,
        /** 캡션·보조 설명. secondary 에 opacity 를 겹쳐 쓰면 대비가 3 아래로 떨어졌다 */
        disabled: tokens.subtle,
      },
      divider: tokens.border,
      error: { main: tokens.gradeBelow },
      warning: { main: tokens.grade3Stopped },
      success: { main: tokens.primary },
      info: { main: tokens.grade2 },
    },
    typography: commonTypography,
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { fontVariantNumeric: "tabular-nums" },
        },
      },
      MuiPaper: {
        styleOverrides: {
          /**
           * MUI 기본 elevation 은 흰색 오버레이를 깔아 표면 색을 회색으로 바꾼다.
           * 오버레이를 끄고 계층은 surface 토큰과 테두리로 만든다.
           */
          root: { backgroundImage: "none" },
          outlined: ({ theme }) => ({
            borderColor: theme.palette.surface.border,
          }),
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderColor: theme.palette.surface.border,
          }),
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: ({ theme }) => ({
            backgroundColor: theme.palette.surface.overlay,
            color: theme.palette.text.primary,
            border: `1px solid ${theme.palette.surface.border}`,
            fontSize: "0.75rem",
          }),
          arrow: ({ theme }) => ({
            color: theme.palette.surface.overlay,
          }),
        },
      },
    },
  });
};

/** 기본 light 테마 (하위 호환성을 위해) */
export const theme = createAppTheme("light");
