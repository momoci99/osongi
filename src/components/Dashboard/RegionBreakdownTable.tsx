import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import type { Theme } from "@mui/material/styles";
import { GradeKeyToKorean, REGION_BREAKDOWN_TABLE } from "../../const/Common";
import DashboardCard from "./DashboardCard";
import ChangeBadge from "./ChangeBadge";
import splitGradeLabel from "../../utils/splitGradeLabel";
import formatWon from "../../utils/formatWon";
import type { DailyDataType } from "../../types/DailyData";

type RegionGradeItem = {
  gradeKey: string;
  quantityKg: number;
  unitPriceWon: number;
};

type RegionBreakdownTableProps = {
  /** 표가 보여주는 범위 이름 (예: "전국", "경북", "봉화 조합") */
  scopeLabel: string;
  latestDate: string;
  regionData: RegionGradeItem[];
  dayComparison: DailyDataType["latestDaily"]["previousDayComparison"];
};

/** 좁은 화면(xs)에서만 보이는 요소 */
const MOBILE_ONLY = { xs: "block", sm: "none" } as const;
/** 좁은 화면(xs)에서 숨기는 표 셀 */
const DESKTOP_CELL = { xs: "none", sm: "table-cell" } as const;

const HEAD_CELL_SX = {
  fontWeight: 600,
  opacity: 0.6,
  whiteSpace: "nowrap",
} as const;

/** 셀 좌우 여백. 카드 padding과 겹쳐 좁은 화면 폭을 낭비하지 않게 줄인다 */
const CELL_SX = { px: { xs: 1, sm: 2 } } as const;

const NUMBER_CELL_SX = {
  ...CELL_SX,
  whiteSpace: "nowrap",
  fontVariantNumeric: "tabular-nums",
} as const;

/** 직전 거래일에 거래가 없던 등급. 0%로 보이면 "변동 없음"으로 오해한다 */
const NO_PREVIOUS_TRADE_LABEL = "전일 거래 없음";

const gradeLabel = (gradeKey: string): string =>
  GradeKeyToKorean[gradeKey as keyof typeof GradeKeyToKorean] ?? gradeKey;

const gradeColor = (theme: Theme, gradeKey: string): string => {
  const color =
    theme.palette.chart[gradeKey as keyof typeof theme.palette.chart];
  return typeof color === "string" ? color : theme.palette.text.secondary;
};

const formatKg = (value: number): string =>
  value.toLocaleString("ko-KR", {
    maximumFractionDigits: REGION_BREAKDOWN_TABLE.QUANTITY_FRACTION_DIGITS,
  });

type GradeCellProps = { item: RegionGradeItem };

/** 등급 셀. 좁은 화면에서는 숨겨진 수량 열을 보조 텍스트로 흡수한다 */
const GradeCell = ({ item }: GradeCellProps) => {
  const theme = useTheme();
  const { main, qualifier } = splitGradeLabel(gradeLabel(item.gradeKey));
  const subTextSx = {
    color: theme.palette.text.secondary,
    lineHeight: 1.3,
  } as const;

  return (
    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.75 }}>
      <Box
        sx={{
          width: 10,
          height: 10,
          mt: 0.625,
          borderRadius: "2px",
          bgcolor: gradeColor(theme, item.gradeKey),
          flexShrink: 0,
        }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ whiteSpace: "nowrap" }}>
          {main}
        </Typography>
        {qualifier && (
          <Typography
            variant="caption"
            sx={{ ...subTextSx, display: "block", whiteSpace: "nowrap" }}
          >
            {qualifier}
          </Typography>
        )}
        <Typography
          variant="caption"
          sx={{
            ...subTextSx,
            display: MOBILE_ONLY,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatKg(item.quantityKg)}kg
        </Typography>
      </Box>
    </Box>
  );
};

/** 내 지역·조합 등급별 수량·단가·전일 대비. 좁은 화면에서는 수량 열을 등급 셀로 합친다 */
const RegionBreakdownTable = ({
  scopeLabel,
  latestDate,
  regionData,
  dayComparison,
}: RegionBreakdownTableProps) => {
  const theme = useTheme();
  const title = (
    <Typography variant="subtitle1">
      {scopeLabel} 등급별 시세 — {latestDate}
    </Typography>
  );

  if (regionData.length === 0) {
    return (
      <DashboardCard>
        {title}
        <Typography
          variant="body2"
          sx={{
            color: theme.palette.text.secondary,
            textAlign: "center",
            py: 3,
          }}
        >
          {scopeLabel}의 최신 공판일 거래가 없습니다.
        </Typography>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard>
      {title}
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ ...HEAD_CELL_SX, ...CELL_SX }}>등급</TableCell>
              <TableCell
                align="right"
                sx={{ ...HEAD_CELL_SX, ...CELL_SX, display: DESKTOP_CELL }}
              >
                수량 (kg)
              </TableCell>
              <TableCell align="right" sx={{ ...HEAD_CELL_SX, ...CELL_SX }}>
                단가 (원/kg)
              </TableCell>
              {dayComparison && (
                <TableCell align="right" sx={{ ...HEAD_CELL_SX, ...CELL_SX }}>
                  전일 대비
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {regionData.map((item) => {
              const change = dayComparison?.gradeChanges.find(
                (c) => c.gradeKey === item.gradeKey,
              );

              return (
                <TableRow key={item.gradeKey}>
                  <TableCell sx={CELL_SX}>
                    <GradeCell item={item} />
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{ ...NUMBER_CELL_SX, display: DESKTOP_CELL }}
                  >
                    {formatKg(item.quantityKg)}
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{ ...NUMBER_CELL_SX, fontWeight: 600 }}
                  >
                    {formatWon(item.unitPriceWon)}
                  </TableCell>
                  {dayComparison && (
                    <TableCell align="right" sx={CELL_SX}>
                      {change ? (
                        <ChangeBadge changePercent={change.changePercent} />
                      ) : (
                        <Typography
                          variant="caption"
                          sx={{ color: theme.palette.text.secondary }}
                        >
                          {NO_PREVIOUS_TRADE_LABEL}
                        </Typography>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </DashboardCard>
  );
};

export default RegionBreakdownTable;
