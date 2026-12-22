import { useState } from "react";
import { Box, Skeleton, Typography } from "@mui/material";
import useRegionManifest from "../hooks/useRegionManifest";
import usePageMeta from "../hooks/usePageMeta";
import { PAGE_META } from "../const/Seo";
import { UNION_SORT_OPTIONS, regionPath, unionPath } from "../const/Regions";
import { AVAILABLE_REGIONS } from "../const/Common";
import PageFrame from "../components/common/PageFrame";
import SegmentedToggle from "../components/common/SegmentedToggle";
import RegionTabs from "../components/Region/RegionTabs";
import ScopeHeadline from "../components/Region/ScopeHeadline";
import ScopeRankList from "../components/Region/ScopeRankList";
import { columnSx, twoColumnSx } from "../components/Region/twoColumnSx";
import koreanDate from "../utils/koreanDate";
import { nationalSeason } from "../utils/scopeSummary";
import { formatWeight } from "../utils/seasonReview";
import type { RegionManifest, ScopeLinkItem, ScopeStats, UnionSortKey } from "../types/region";

const INTRO_SX = { fontSize: "0.875rem", lineHeight: 1.7, color: "text.secondary", wordBreak: "keep-all", textWrap: "pretty" } as const;

const toItem = ({ name, region, season }: ScopeStats, path: string): ScopeLinkItem => ({
  name,
  path,
  region,
  avgPricePerKg: season?.avgPricePerKg ?? null,
  totalQuantityKg: season?.totalQuantityKg ?? null,
});

const sortValue = (item: ScopeLinkItem, key: UnionSortKey): number | null =>
  key === "quantity" ? item.totalQuantityKg : item.avgPricePerKg;

/**
 * 선택한 정렬 기준으로 내림차순.
 * 최신 시즌 집계가 없는 조합은 순위를 다투지 않으므로 항상 목록 끝에 둔다.
 */
const sortItems = (
  items: ScopeLinkItem[],
  key: UnionSortKey
): ScopeLinkItem[] =>
  [...items].sort((a, b) => {
    const left = sortValue(a, key);
    const right = sortValue(b, key);
    if (left === null && right === null) return a.name.localeCompare(b.name, "ko");
    if (left === null) return 1;
    if (right === null) return -1;
    return right - left;
  });

/** 전국 결론 한 문장: 얼마나 거래됐고 어디가 가장 비쌌는지 */
const describeSeason = (seasonYear: number, quantityKg: number, unions: ScopeLinkItem[]): string => {
  if (quantityKg === 0) return "아직 거래 기록이 없습니다.";
  const [top] = sortItems(unions, "price");
  const total = `${seasonYear} 시즌 거래량은 ${formatWeight(quantityKg)}입니다.`;
  return top?.avgPricePerKg ? `${total} 평균 단가가 가장 높은 조합은 ${top.region} ${top.name}입니다.` : total;
};

type RegionIndexContentProps = { manifest: RegionManifest };

const RegionIndexContent = ({ manifest }: RegionIndexContentProps) => {
  const [sortKey, setSortKey] = useState<UnionSortKey>("quantity");
  const { quantityKg, priceWon } = nationalSeason(manifest);
  const regions = Object.values(manifest.regions).map((stats) => toItem(stats, regionPath(stats.name)));
  const unions = Object.values(manifest.unions).map((stats) => toItem(stats, unionPath(stats.region, stats.name)));

  return (
    <>
      <RegionTabs note={`${koreanDate(manifest.latestDate)} 공판까지`} />
      <Box sx={twoColumnSx}>
        <Box sx={columnSx}>
          <ScopeHeadline
            title="지역별 송이 시세"
            caption={`${manifest.latestSeasonYear} 시즌 전국 1kg 평균`}
            priceWon={priceWon}
          >
            <Typography sx={{ mt: 0.75 }}>{describeSeason(manifest.latestSeasonYear, quantityKg, unions)}</Typography>
          </ScopeHeadline>
          <ScopeRankList title="지역 비교" items={sortItems(regions, "quantity")} plain />
        </Box>
        <Box sx={columnSx}>
          <ScopeRankList
            title="산림조합별 시세"
            items={sortItems(unions, sortKey)}
            showRegion
            metric={sortKey}
            action={
              <SegmentedToggle label="조합 정렬 기준" value={sortKey} options={UNION_SORT_OPTIONS} onChange={setSortKey} />
            }
          />
          <Box>
            <Typography sx={INTRO_SX}>
              {AVAILABLE_REGIONS.join("·")} {regions.length}개 지역과 {unions.length}개 산림조합의 송이버섯 공판
              시세입니다. 이름을 누르면 등급별 단가와 거래량, 연도별 추이를 볼 수 있습니다.
            </Typography>
            <Typography sx={{ ...INTRO_SX, mt: 1 }}>
              산림조합중앙회가 공개한 공판 실적을 시즌(9~11월) 중 약 1시간 주기로 수집해 정리합니다. 표시 가격은
              실제 거래가가 아닌 참고 정보입니다.
            </Typography>
          </Box>
        </Box>
      </Box>
    </>
  );
};

/** /region — 지역·조합 페이지 허브 */
const RegionIndex = () => {
  usePageMeta(PAGE_META.regionIndex);
  const { manifest, error } = useRegionManifest();

  if (error) {
    return (
      <PageFrame>
        <Typography color="error">시세 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</Typography>
      </PageFrame>
    );
  }

  return (
    <PageFrame ready={manifest !== null}>
      {manifest ? (
        <RegionIndexContent manifest={manifest} />
      ) : (
        <>
          <Skeleton variant="text" width={260} height={44} />
          <Skeleton variant="rounded" height={480} sx={{ mt: 3, borderRadius: "12px" }} />
        </>
      )}
    </PageFrame>
  );
};

export default RegionIndex;
