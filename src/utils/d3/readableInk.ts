import * as d3 from "d3";
import type { Theme } from "@mui/material/styles";

/** WCAG 상대 휘도 */
const luminance = (color: string): number => {
  const { r, g, b } = d3.rgb(color);
  const [red, green, blue] = [r, g, b].map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

export const contrastRatio = (a: string, b: string): number => {
  const [bright, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (bright + 0.05) / (dark + 0.05);
};

/** 칠한 칸 위에 얹을 글자색. 글자색과 바탕색 가운데 더 잘 읽히는 쪽을 고른다 */
const readableInk = (fill: string, { palette }: Theme): string =>
  contrastRatio(palette.text.primary, fill) >= contrastRatio(palette.surface.raised, fill)
    ? palette.text.primary
    : palette.surface.raised;

export default readableInk;
