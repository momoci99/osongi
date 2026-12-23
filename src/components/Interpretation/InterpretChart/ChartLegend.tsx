import { Box } from "@mui/material";

const itemSx = { display: "inline-flex", alignItems: "center", gap: 0.75, whiteSpace: "nowrap" } as const;

/** 선과 점이 무엇인지 알려 주는 범례 */
const ChartLegend = ({ bandPercent }: { bandPercent: number }) => (
  <Box sx={{ display: "flex", flexWrap: "wrap", columnGap: 2, rowGap: 0.5, fontSize: "0.8125rem", color: "text.secondary" }}>
    <Box component="span" sx={itemSx}>
      <Box component="span" sx={{ width: 18, height: 3, borderRadius: 1, bgcolor: "chart.main" }} />
      실제 가격
    </Box>
    <Box component="span" sx={itemSx}>
      <Box component="span" sx={{ width: 18, borderTop: "2px dashed", borderColor: "text.disabled" }} />
      계산한 보통 가격
    </Box>
    <Box component="span" sx={itemSx}>
      <Box component="span" sx={{ width: 11, height: 11, borderRadius: "50%", border: "2.5px solid", borderColor: "chart.main" }} />
      {`약 ${bandPercent}% 넘게 차이 난 날`}
    </Box>
  </Box>
);

export default ChartLegend;
