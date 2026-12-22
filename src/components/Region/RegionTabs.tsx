import { Box } from "@mui/material";
import { Link as RouterLink } from "react-router";
import { AVAILABLE_REGIONS } from "../../const/Common";
import { REGION_ROUTE_PREFIX, regionPath } from "../../const/Regions";
import scopeTabSx from "../common/scopeTabSx";

type RegionTabsProps = {
  /** 지금 보는 지역. 전국이면 비운다 */
  region?: string;
  /** 조합 화면이면 지역 탭은 지금 화면이 아니라 상위 화면을 가리킨다 */
  isUnionPage?: boolean;
  /** 오른쪽 끝의 날짜 안내 */
  note: string;
};

const TABS = [
  { name: undefined, label: "전국", path: REGION_ROUTE_PREFIX },
  ...AVAILABLE_REGIONS.map((name) => ({ name, label: name, path: regionPath(name) })),
];

/** 지역 화면끼리 오가는 글자 탭. 대시보드의 지역 선택과 같은 자리, 같은 모양이다 */
const RegionTabs = ({ region, isUnionPage = false, note }: RegionTabsProps) => (
  <Box
    sx={{
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      columnGap: 3,
      rowGap: 1,
      mb: { xs: 2.5, md: 5 },
    }}
  >
    <Box component="nav" aria-label="지역 선택" sx={{ display: "flex", gap: { xs: 2, sm: 2.5 } }}>
      {TABS.map(({ name, label, path }) => {
        const selected = name === region;
        return (
          <Box
            key={path}
            component={RouterLink}
            to={path}
            aria-current={selected ? (isUnionPage ? "true" : "page") : undefined}
            sx={scopeTabSx(selected)}
          >
            {label}
          </Box>
        );
      })}
    </Box>
    <Box component="span" sx={{ ml: { sm: "auto" }, fontSize: "0.875rem", color: "text.secondary" }}>
      {note}
    </Box>
  </Box>
);

export default RegionTabs;
