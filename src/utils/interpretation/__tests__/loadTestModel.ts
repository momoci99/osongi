import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { toGradeRows } from "../../analysisQuery/rows";
import { decodeFloat16 } from "../decodeFloat16";
import type { ModelManifest, UsualPriceModel } from "../types";

const read = (path: string) => readFileSync(resolve(process.cwd(), "public", path));

/** 배포하는 모델 파일을 그대로 읽는다 */
export const loadTestModel = (year: number): UsualPriceModel => {
  const manifest: ModelManifest = JSON.parse(read("models/usual-price/manifest.json").toString());
  const file = read(`models/usual-price/${year}.bin`);
  const weights = decodeFloat16(new Uint8Array(file).buffer);
  return { manifest, stats: manifest.stats[year], weights };
};

export const loadTestRows = () => toGradeRows(JSON.parse(read("auction-data/complete-dataset.json").toString()).data);
