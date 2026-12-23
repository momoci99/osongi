import { USUAL_PRICE_MODEL } from "../../const/Interpretation";
import { decodeFloat16 } from "./decodeFloat16";
import type { ModelManifest, UsualPriceModel } from "./types";

let manifestPromise: Promise<ModelManifest> | null = null;
const modelCache = new Map<string, Promise<UsualPriceModel>>();

const fetchFile = async (name: string): Promise<Response> => {
  const response = await fetch(`${USUAL_PRICE_MODEL.BASE_PATH}/${name}`);
  if (!response.ok) throw new Error(`해석 모델을 받지 못했습니다 (${response.status})`);
  return response;
};

const loadManifest = (): Promise<ModelManifest> => {
  manifestPromise ??= fetchFile("manifest.json").then((response) => response.json());
  manifestPromise.catch(() => {
    manifestPromise = null;
  });
  return manifestPromise;
};

/** 그 시즌을 빼고 배운 모델을 받는다. 답을 미리 본 모델로 해석하지 않기 위해서다 */
export const loadUsualPriceModel = (year: number): Promise<UsualPriceModel> => {
  const key = String(year);
  const cached = modelCache.get(key);
  if (cached) return cached;

  const promise = loadManifest().then(async (manifest) => {
    const name = manifest.stats[key] ? key : USUAL_PRICE_MODEL.ALL_SEASONS;
    const weights = decodeFloat16(await (await fetchFile(`${name}.bin`)).arrayBuffer());
    return { manifest, stats: manifest.stats[name], weights };
  });
  modelCache.set(key, promise);
  promise.catch(() => modelCache.delete(key));
  return promise;
};
