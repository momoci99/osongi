import { Box, Skeleton, Typography } from "@mui/material";
import { Navigate, useParams } from "react-router";
import useRegionManifest from "../hooks/useRegionManifest";
import useUnionFires from "../hooks/useUnionFires";
import { groupFireEvents } from "../utils/wildfire/unionFires";
import usePageMeta from "../hooks/usePageMeta";
import { regionPageMeta, unionPageMeta } from "../const/Seo";
import {
  REGION_ROUTE_PREFIX,
  isRegionName,
  isUnionOfRegion,
  regionPath,
  unionPath,
} from "../const/Regions";
import { toScopeMetaFacts } from "../utils/regionNarrative";
import isInSeason from "../utils/isInSeason";
import koreanDate from "../utils/koreanDate";
import { scopeFacts, summarizeScope } from "../utils/scopeSummary";
import FactList from "../components/common/FactList";
import PageFrame from "../components/common/PageFrame";
import RegionTabs from "../components/Region/RegionTabs";
import ScopeGradeTable from "../components/Region/ScopeGradeTable";
import ScopeHeadline from "../components/Region/ScopeHeadline";
import ScopeNarrative from "../components/Region/ScopeNarrative";
import ScopeRankList from "../components/Region/ScopeRankList";
import ScopeYearlyChart from "../components/Region/ScopeYearlyChart";
import { columnSx, twoColumnSx } from "../components/Region/twoColumnSx";
import type {
  RegionManifest,
  ScopeLinkItem,
  ScopeStats,
} from "../types/region";

/** 지역 페이지는 소속 조합, 조합 페이지는 같은 지역의 다른 조합을 링크한다 */
const buildLinkItems = (
  manifest: RegionManifest,
  region: string,
  currentUnion: string | undefined
): ScopeLinkItem[] => {
  const unionNames = manifest.regions[region]?.unions ?? [];

  return unionNames
    .filter((name) => name !== currentUnion)
    .map((name) => {
      const stats = manifest.unions[name];
      return {
        name,
        path: unionPath(region, name),
        region,
        avgPricePerKg: stats?.season?.avgPricePerKg ?? null,
        totalQuantityKg: stats?.season?.totalQuantityKg ?? null,
      };
    })
    .sort((a, b) => (b.totalQuantityKg ?? 0) - (a.totalQuantityKg ?? 0));
};

type ScopeBodyProps = {
  stats: ScopeStats;
  manifest: RegionManifest;
  union: string | undefined;
};

const ScopeBody = ({ stats, manifest, union }: ScopeBodyProps) => {
  const isUnion = union !== undefined;
  const { region, name, season, latestSeasonYear } = stats;
  const fireFile = useUnionFires();
  const regionUnions = manifest.regions[region]?.unions ?? [];
  /** 조합 페이지는 그 조합, 지역 페이지는 소속 조합 전체의 산불 */
  const fires = fireFile ? groupFireEvents(fireFile.unions, isUnion ? [union] : regionUnions) : undefined;
  const { year, priceWon, change } = summarizeScope(stats);

  return (
    <>
      <RegionTabs
        region={region}
        isUnionPage={isUnion}
        note={`${koreanDate(manifest.latestDate)} 공판까지`}
      />
      <Box sx={twoColumnSx}>
        <Box sx={columnSx}>
          <Box>
            <ScopeHeadline
              title={`${name} 송이 시세`}
              caption={`${year} 시즌 1kg 평균`}
              priceWon={priceWon}
              change={change}
            />
            <Box sx={{ mt: 3 }}>
              <FactList facts={scopeFacts(stats, isUnion ? undefined : regionUnions.length)} />
              <ScopeNarrative stats={stats} />
            </Box>
          </Box>
          <ScopeGradeTable
            seasonYear={latestSeasonYear}
            grades={stats.grades}
            latestDaily={stats.latestDaily}
          />
        </Box>
        <Box sx={columnSx}>
          <ScopeYearlyChart
            yearly={stats.yearly}
            ongoingYear={isInSeason(manifest.latestDate) ? latestSeasonYear : undefined}
            scopeName={name}
            fires={fires}
          />
          <ScopeRankList
            title={isUnion ? `${region}의 다른 조합` : `${region} 조합별 시세`}
            items={buildLinkItems(manifest, region, union)}
            /** 기준이 없으면 조합이 늘어서도 어디가 비싼지 숫자를 일일이 대봐야 한다 */
            compareTo={season ? { name: isUnion ? name : "평균", priceWon: season.avgPricePerKg } : undefined}
          />
        </Box>
      </Box>
    </>
  );
};

/** 지역(/region/경북) · 조합(/region/경북/봉화) 상세 페이지 */
const RegionDetail = () => {
  const { region, union } = useParams();
  const { manifest, error } = useRegionManifest();

  const validRegion = isRegionName(region);
  const validUnion = union === undefined || isUnionOfRegion(region, union);
  const stats: ScopeStats | null =
    manifest && validRegion && validUnion
      ? union
        ? (manifest.unions[union] ?? null)
        : (manifest.regions[region] ?? null)
      : null;

  const path =
    validRegion && region
      ? union
        ? unionPath(region, union)
        : regionPath(region)
      : REGION_ROUTE_PREFIX;
  const facts = stats ? toScopeMetaFacts(stats) : undefined;

  usePageMeta(
    union && validUnion && region
      ? unionPageMeta(region, union, path, facts)
      : regionPageMeta(region ?? "전국", path, facts)
  );

  /** 존재하지 않는 지역·조합은 허브 페이지로 흘려보낸다 */
  if (!validRegion || !validUnion) {
    return <Navigate to={REGION_ROUTE_PREFIX} replace />;
  }

  if (error) {
    return (
      <PageFrame>
        <Typography color="error">시세 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</Typography>
      </PageFrame>
    );
  }

  if (!manifest) {
    return (
      <PageFrame>
        <Skeleton variant="text" width={220} height={44} />
        <Skeleton variant="rounded" height={480} sx={{ mt: 3, borderRadius: "12px" }} />
      </PageFrame>
    );
  }

  if (!stats) {
    return <Navigate to={REGION_ROUTE_PREFIX} replace />;
  }

  return (
    <PageFrame ready>
      {/** 다른 곳으로 옮기면 고른 연도를 잊고 새로 시작한다 */}
      <ScopeBody key={path} stats={stats} manifest={manifest} union={union} />
    </PageFrame>
  );
};

export default RegionDetail;
