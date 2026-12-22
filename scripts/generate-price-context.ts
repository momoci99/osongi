#!/usr/bin/env node
/**
 * 대시보드의 시즌 추이·예년 범위 매니페스트를 만든다.
 * 브라우저가 전체 데이터셋을 받지 않고도 오늘 시세를 예년과 비교할 수 있게 한다.
 */
import { readdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { GradeKeyToKorean } from "../src/const/Common";
import { PRICE_CONTEXT } from "../src/const/PriceContext";
import type { MushroomAuctionDataRaw } from "../src/types/data";
import buildPriceContext, {
  type TradeRow,
} from "../src/utils/priceContext/buildPriceContext";

const PUBLIC_DIR = join(process.cwd(), "public");
const DATA_ROOT = join(PUBLIC_DIR, "auction-data");
const OUTPUT_FILE = join(PUBLIC_DIR, PRICE_CONTEXT.PUBLIC_PATH);
const GRADE_KEYS = Object.keys(GradeKeyToKorean) as (keyof typeof GradeKeyToKorean)[];

/** "2026/10/8.json" 형태의 일별 파일 */
const DAY_FILE_PATTERN = /^\d{4}[\\/]\d{1,2}[\\/]\d{1,2}\.json$/;

/** "1,909.18kg" → 1909.18 */
const parseNumber = (value: string): number =>
  parseFloat(value.replace(/[^\d.]/g, "")) || 0;

/** "2026/10/8.json" → 그날의 거래 */
const readDay = (path: string): TradeRow[] => {
  const [year, month, day] = path.replace(".json", "").split(/[\\/]/);
  const date = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const records = JSON.parse(
    readFileSync(join(DATA_ROOT, path), "utf-8"),
  ) as MushroomAuctionDataRaw[];

  return records.flatMap((record) =>
    GRADE_KEYS.map((gradeKey) => ({
      date,
      region: record.region,
      union: record.union,
      gradeKey,
      quantityKg: parseNumber(record[gradeKey].quantity),
      unitPriceWon: parseNumber(record[gradeKey].unitPrice),
    })),
  );
};

const context = buildPriceContext(
  readdirSync(DATA_ROOT, { recursive: true, encoding: "utf-8" })
    .filter((path) => DAY_FILE_PATTERN.test(path))
    .flatMap(readDay),
);
if (!context) throw new Error("거래 기록이 없어 가격 맥락을 만들지 못했습니다.");

writeFileSync(OUTPUT_FILE, JSON.stringify(context));
console.log(`가격 맥락 생성: ${context.latestDate}, 범위 ${Object.keys(context.scopes).length}개`);
