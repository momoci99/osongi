import type { Fact } from "../components/common/FactList";
import { GradeKeyToKorean } from "../const/Common";
import type { RegionManifest, ScopeStats } from "../types/region";
import formatWon from "./formatWon";
import koreanDate from "./koreanDate";
import { formatEok, formatWeight } from "./seasonReview";

const PERCENT = 100;

export type ScopeSummary = {
  /** 대표 숫자의 시즌. 최신 시즌 거래가 없으면 마지막으로 거래한 시즌 */
  year: number;
  priceWon: number | null;
  change?: { fromYear: number; percent: number };
};

/** 최신 시즌, 없으면 마지막 기록 시즌의 평균 단가와 그 앞 시즌 대비 변화 */
export const summarizeScope = ({ season, yearly, latestSeasonYear }: ScopeStats): ScopeSummary => {
  const last = yearly.at(-1);
  if (!season && !last) return { year: latestSeasonYear, priceWon: null };

  const year = season ? latestSeasonYear : (last?.year ?? latestSeasonYear);
  const priceWon = season?.avgPricePerKg ?? last?.avgPricePerKg ?? null;
  const previous = yearly.find((entry) => entry.year === year - 1);
  if (priceWon === null || !previous) return { year, priceWon };
  return {
    year,
    priceWon,
    change: { fromYear: previous.year, percent: (priceWon / previous.avgPricePerKg - 1) * PERCENT },
  };
};

const gradeLabel = (gradeKey: string): string =>
  GradeKeyToKorean[gradeKey as keyof typeof GradeKeyToKorean] ?? gradeKey;

/** 대표 단가 아래 붙는 시즌 요약. 거래가 없으면 마지막 기록 시즌으로 채운다 */
export const scopeFacts = (stats: ScopeStats, unionCount?: number): Fact[] => {
  const { season, peak, quantityRank, latestSeasonYear, yearly } = stats;
  const unions = unionCount === undefined ? [] : [{ title: "소속 조합", content: `${unionCount}곳` }];
  const totals = season ?? yearly.at(-1);

  return [
    ...(season ? [] : [{ title: `${latestSeasonYear} 시즌`, content: "거래 없음" }]),
    ...(totals
      ? [
          { title: "거래량", content: formatWeight(totals.totalQuantityKg) },
          { title: "총 거래금액", content: formatEok(totals.totalAmountWon) },
        ]
      : []),
    ...(season && peak
      ? [
          {
            title: `최고가 (${koreanDate(peak.date)} ${gradeLabel(peak.gradeKey)})`,
            content: `${formatWon(peak.priceWon)}원`,
          },
        ]
      : []),
    ...(season && quantityRank
      ? [{ title: "거래량 순위", content: `${quantityRank.of}개 조합 중 ${quantityRank.rank}위` }]
      : []),
    ...unions,
  ];
};

/** 지역 합계로 낸 전국 시즌 평균 단가와 거래량. 조합 합계를 쓰면 지역 직판분이 빠진다 */
export const nationalSeason = (manifest: RegionManifest) => {
  const seasons = Object.values(manifest.regions).flatMap(({ season }) => season ?? []);
  const quantityKg = seasons.reduce((sum, season) => sum + season.totalQuantityKg, 0);
  const amountWon = seasons.reduce((sum, season) => sum + season.totalAmountWon, 0);
  return { quantityKg, priceWon: quantityKg > 0 ? amountWon / quantityKg : null };
};
