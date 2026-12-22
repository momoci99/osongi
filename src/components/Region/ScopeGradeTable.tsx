import { Box, Typography } from "@mui/material";
import { GRADE_OPTIONS, GradeKeyToKorean } from "../../const/Common";
import formatWon from "../../utils/formatWon";
import koreanDate from "../../utils/koreanDate";
import { formatWeight } from "../../utils/seasonReview";
import splitGradeLabel from "../../utils/splitGradeLabel";
import type { GradeStat, LatestDailyStat } from "../../types/region";
import { cellSx, headCellSx, nameCellSx, subTextSx, tableSx } from "./tableSx";

type ScopeGradeTableProps = {
  seasonYear: number;
  grades: GradeStat[];
  latestDaily: LatestDailyStat | null;
};

const PERCENT = 100;

const gradeName = (gradeKey: string) =>
  splitGradeLabel(GradeKeyToKorean[gradeKey as keyof typeof GradeKeyToKorean] ?? gradeKey);

const formatShare = (quantityKg: number, total: number): string => {
  const share = (quantityKg / total) * PERCENT;
  return share < 1 ? "1% 미만" : `${Math.round(share)}%`;
};

/** 단가와 그 아래 물량. 거래가 없던 칸은 줄표 */
const PriceCell = ({ stat, strong = false }: { stat: GradeStat | undefined; strong?: boolean }) => (
  <Box component="td" sx={{ ...cellSx, fontWeight: strong ? 600 : 400 }}>
    {stat ? (
      <>
        {formatWon(stat.avgUnitPriceWon)}원
        <Box component="span" sx={subTextSx}>
          {formatWeight(stat.quantityKg)}
        </Box>
      </>
    ) : (
      "–"
    )}
  </Box>
);

/** 등급별 최근 공판일 단가와 시즌 평균을 한 표에서 견준다 */
const ScopeGradeTable = ({ seasonYear, grades, latestDaily }: ScopeGradeTableProps) => {
  const daily = latestDaily?.grades.length ? latestDaily : null;
  const total = grades.reduce((sum, { quantityKg }) => sum + quantityKg, 0);
  const rows = GRADE_OPTIONS.map(({ value }) => ({
    gradeKey: value,
    season: grades.find(({ gradeKey }) => gradeKey === value),
    day: daily?.grades.find(({ gradeKey }) => gradeKey === value),
  })).filter(({ season, day }) => season || day);

  return (
    <Box component="section">
      <Typography component="h2" sx={{ mb: 1, fontSize: "1.125rem", fontWeight: 700 }}>
        등급별 1kg 단가
      </Typography>
      {rows.length === 0 ? (
        <Typography sx={{ color: "text.secondary" }}>
          {seasonYear} 시즌에는 등급별 거래 기록이 없습니다.
        </Typography>
      ) : (
        <Box component="table" sx={tableSx}>
          <thead>
            <tr>
              <Box component="td" sx={headCellSx} />
              {daily ? (
                <Box component="th" scope="col" sx={headCellSx}>
                  {koreanDate(daily.date)}
                </Box>
              ) : null}
              <Box component="th" scope="col" sx={headCellSx}>
                {seasonYear} 시즌
              </Box>
              <Box component="th" scope="col" sx={headCellSx}>
                비중
              </Box>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ gradeKey, season, day }) => {
              const { main, qualifier } = gradeName(gradeKey);
              return (
                <tr key={gradeKey}>
                  <Box component="th" scope="row" sx={nameCellSx}>
                    {main}
                    {qualifier ? (
                      <Box component="span" sx={subTextSx}>
                        {qualifier}
                      </Box>
                    ) : null}
                  </Box>
                  {daily ? <PriceCell stat={day} strong /> : null}
                  <PriceCell stat={season} strong={!daily} />
                  <Box component="td" sx={{ ...cellSx, color: "text.secondary" }}>
                    {season && total > 0 ? formatShare(season.quantityKg, total) : "–"}
                  </Box>
                </tr>
              );
            })}
          </tbody>
        </Box>
      )}
    </Box>
  );
};

export default ScopeGradeTable;
