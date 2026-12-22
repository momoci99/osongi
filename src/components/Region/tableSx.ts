/** 이름은 왼쪽, 숫자는 오른쪽. 행 사이에만 가는 선을 둔다 */
export const tableSx = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: "0.9375rem",
  fontVariantNumeric: "tabular-nums",
} as const;

export const cellSx = {
  py: { xs: 1.25, md: 1.5 },
  px: 0,
  pl: 1,
  textAlign: "right",
  whiteSpace: "nowrap",
  borderTop: 1,
  borderColor: "surface.border",
} as const;

export const nameCellSx = { ...cellSx, pl: 0, textAlign: "left", fontWeight: 600 } as const;

export const headCellSx = {
  ...cellSx,
  py: 0.75,
  borderTop: 0,
  fontSize: "0.8125rem",
  fontWeight: 400,
  color: "text.secondary",
} as const;

/** 값 아래 덧붙이는 작은 글자 */
export const subTextSx = {
  display: "block",
  fontSize: "0.8125rem",
  fontWeight: 400,
  color: "text.secondary",
} as const;
