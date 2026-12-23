import { Box, Typography } from "@mui/material";
import formatChange from "../../utils/formatChange";
import trendColor from "../../utils/trendColor";
import type { ConditionGroup, Contribution } from "../../utils/interpretation/types";

type ContributionListProps = { contributions: Contribution[] | null; pending: boolean };

const PERCENT = 100;
const GROUP_LABEL: Record<ConditionGroup, string> = {
  marketPrice: "직전 전국 시세",
  season: "시기",
  place: "지역·조합",
  ownQuantity: "거래 물량",
  marketQuantity: "전국 물량 변화",
};

/** 통상 가격을 조건마다 얼마나 올리거나 내렸는지 가운데 선에서 좌우로 뻗는 막대로 보인다 */
const ContributionList = ({ contributions, pending }: ContributionListProps) => {
  const items = [...(contributions ?? [])].sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect));
  const largest = Math.max(...items.map(({ effect }) => Math.abs(effect)), Number.EPSILON);

  return (
    <Box component="section" aria-busy={pending}>
      <Typography component="h3" sx={{ fontSize: "1rem", fontWeight: 700 }}>통상 가격은 이렇게 나왔습니다</Typography>
      <Typography sx={{ mt: 0.5, mb: 1.5, fontSize: "0.875rem", color: "text.secondary" }}>
        다른 시즌의 같은 등급과 견주어, 조건마다 통상 가격을 얼마나 높이거나 낮췄는지입니다. 원인이 아니라 관련된 크기입니다.
      </Typography>
      {!pending && items.length === 0 ? (
        <Typography sx={{ color: "text.secondary" }}>조건별 크기를 계산하지 못했습니다.</Typography>
      ) : (
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", minHeight: 200, opacity: pending ? 0.45 : 1, transition: "opacity 120ms" }}>
          {items.map(({ group, effect }) => {
            const percent = (Math.exp(effect) - 1) * PERCENT;
            const share = (Math.abs(effect) / largest) * (PERCENT / 2);
            return (
              <Box
                component="li"
                key={group}
                sx={{
                  display: "grid",
                  gridTemplateColumns: "8em minmax(0, 1fr) 5.25em",
                  alignItems: "center",
                  gap: 1.5,
                  py: 1,
                  borderBottom: "1px solid",
                  borderColor: "surface.border",
                  fontSize: "0.9375rem",
                }}
              >
                <span>{GROUP_LABEL[group]}</span>
                <Box aria-hidden sx={{ position: "relative", height: 10 }}>
                  <Box sx={{ position: "absolute", left: "50%", top: -4, bottom: -4, borderLeft: "1px solid", borderColor: "surface.borderStrong" }} />
                  <Box
                    sx={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      width: `${share}%`,
                      ...(effect >= 0 ? { left: "50%", borderRadius: "0 4px 4px 0" } : { right: "50%", borderRadius: "4px 0 0 4px" }),
                      bgcolor: (theme) => trendColor(theme, effect),
                    }}
                  />
                </Box>
                <Box component="span" sx={{ textAlign: "right", whiteSpace: "nowrap", fontWeight: 600, color: (theme) => trendColor(theme, percent) }}>
                  {formatChange(percent)}
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default ContributionList;
