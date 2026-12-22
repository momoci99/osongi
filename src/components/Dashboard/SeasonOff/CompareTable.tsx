import { Box, Typography } from "@mui/material";
import formatWon from "../../../utils/formatWon";
import { formatWeight } from "../../../utils/seasonReview";

export type CompareRow = {
  name: string;
  avgPriceWon: number;
  quantityKg: number;
  /** 내 지역처럼 눈에 띄어야 하는 행 */
  emphasized?: boolean;
};

type CompareTableProps = { title: string; rows: CompareRow[] };

const cellSx = { py: { xs: 1.25, md: 1.5 }, px: 0, textAlign: "right", borderTop: 1, borderColor: "surface.border" } as const;

/** 이름별 평균 단가와 거래량 비교 */
const CompareTable = ({ title, rows }: CompareTableProps) => (
  <Box component="section">
    <Typography component="h2" sx={{ mb: 1, fontSize: "1.125rem", fontWeight: 700 }}>
      {title}
    </Typography>
    <Box component="table" sx={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9375rem" }}>
      <Box component="thead" sx={{ fontSize: "0.8125rem", color: "text.secondary", "& th": { fontWeight: 400 } }}>
        <tr>
          <Box component="td" sx={{ ...cellSx, borderTop: 0, py: 0.75 }} />
          <Box component="th" scope="col" sx={{ ...cellSx, borderTop: 0, py: 0.75 }}>1kg 평균</Box>
          <Box component="th" scope="col" sx={{ ...cellSx, borderTop: 0, py: 0.75 }}>거래량</Box>
        </tr>
      </Box>
      <tbody>
        {rows.map(({ name, avgPriceWon, quantityKg, emphasized }) => (
          <tr key={name}>
            <Box
              component="th"
              scope="row"
              sx={{ ...cellSx, textAlign: "left", fontWeight: emphasized ? 700 : 400, color: "text.primary" }}
            >
              {name}
            </Box>
            <Box component="td" sx={{ ...cellSx, fontWeight: 600 }}>{formatWon(avgPriceWon)}원</Box>
            <Box component="td" sx={{ ...cellSx, color: "text.secondary" }}>{formatWeight(quantityKg)}</Box>
          </tr>
        ))}
      </tbody>
    </Box>
  </Box>
);

export default CompareTable;
