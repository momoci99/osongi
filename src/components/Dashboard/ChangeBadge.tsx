import { Box, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { REGION_BREAKDOWN_TABLE } from "../../const/Common";
import formatChange from "../../utils/formatChange";
import trendColor from "../../utils/trendColor";

type ChangeBadgeProps = {
  /** 전일 대비 변화율 (%) */
  changePercent: number;
};

/**
 * 전일 대비 변화율 배지.
 * 좁은 화면에서 화살표와 숫자가 두 줄로 갈라지지 않도록 한 덩어리로 묶는다.
 */
const ChangeBadge = ({ changePercent }: ChangeBadgeProps) => {
  const theme = useTheme();
  const color = trendColor(theme, changePercent);

  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        minWidth: REGION_BREAKDOWN_TABLE.CHANGE_BADGE_MIN_WIDTH,
        px: 0.75,
        py: 0.25,
        borderRadius: 1,
        color,
        bgcolor: alpha(color, REGION_BREAKDOWN_TABLE.CHANGE_BADGE_BG_ALPHA),
        fontSize: "0.75rem",
        fontWeight: 600,
        textAlign: "center",
        whiteSpace: "nowrap",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {formatChange(changePercent)}
    </Box>
  );
};

export default ChangeBadge;
