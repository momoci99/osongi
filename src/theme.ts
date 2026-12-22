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
  /** 차트의 주인공 자료. 라이트에서는 글자용 대표색이 면에서 탁해 보여 더 밝은 금색을 쓴다 */
  main: string;
  /** 크기를 칠하는 단계 색 (작은 값 → 큰 값). 바탕에서 멀어지는 쪽으로만 명도가 움직인다 */
  ramp: string[];
  /** 옅은 대표색 — 고르지 않은 막대, 지난 시즌 선처럼 배경이 되는 자료 */
  soft: string;
  /** 날씨 뷰 — 기온 밴드·지면온도 선은 한 영역에 겹치므로 서로 구분되게 검증했다 (dataviz validate_palette) */
  weather: { rain: string; temperature: string; ground: string };
  /** 대형 산불 표식 — 무채색 막대 위에서 눈에 띄는 주홍 */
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
 * 3. 대표색(primary)은 하나다. 로고, 고른 항목, 차트의 주인공 자료에 같이 쓴다.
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
    brand: "#985800",
    /** 막대·선처럼 면적이 있는 자리의 대표색 */
    brandFill: "#D67F00",
    brandSoft: "#F6C878",
    accent: "#A7401B",
    up: "#D0281C",
    down: "#1D64D8",
    grade1: "#D67F00",
    grade2: "#2F62CC",
    grade3Stopped: "#0E9488",
    grade3Estimated: "#9A78DC",
    gradeBelow: "#CF6259",
    mixedGrade: "#7D8790",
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
    brand: "#EDB53A",
    brandFill: "#EDB53A",
    brandSoft: "#6D5727",
    accent: "#E07A52",
    up: "#FF6B62",
    down: "#5B9DFF",
    grade1: "#EDB53A",
    grade2: "#4C90FA",
    grade3Stopped: "#2BB5A6",
    grade3Estimated: "#BBA3F0",
    gradeBelow: "#D9776E",
    mixedGrade: "#68727C",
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

/** 차트 역할 색 — 크기는 대표색 한 가지의 단계로, 나머지 색은 뜻이 있는 계열에만 */
const chartPalette = (
  tokens: (typeof COLOR_TOKENS)["light" | "dark"],
  isLight: boolean
): ChartPalette => ({
  main: tokens.brandFill,
  ramp: isLight
    ? ["#FFEBB8", "#FBB72E", "#D67200", "#7A3200"]
    : ["#35291A", "#84521A", "#D98F22", "#FFE394"],
  soft: tokens.brandSoft,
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
        main: tokens.brand,
        dark: tokens.brand,
        contrastText: tokens.raised,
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
      error: { main: tokens.up },
      warning: { main: tokens.brandFill },
      success: { main: tokens.grade3Stopped },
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
