import { describe, it, expect, vi, beforeEach } from "vitest";

const getLocalMetadata = vi.fn();
const validateLocalData = vi.fn();
const downloadCompleteDataset = vi.fn();

vi.mock("../../database", () => ({ db: {}, CURRENT_DB_VERSION: "2.0.0" }));
vi.mock("../aggregations", () => ({ queryByDateRange: vi.fn(), getAggregatedData: vi.fn() }));
vi.mock("../versionCheck", () => ({ fetchServerVersion: vi.fn() }));
vi.mock("../persistence", () => ({ saveToIndexedDB: vi.fn(), performDatabaseReset: vi.fn() }));
vi.mock("../validation", () => ({ getLocalMetadata, validateLocalData }));
vi.mock("../download", () => ({ downloadCompleteDataset }));

const STALE_METADATA = {
  version: "old",
  dbVersion: "2.0.0",
  totalRecords: 1,
  lastUpdated: "2020-01-01T00:00:00.000Z",
  dateRangeLatest: "2026-10-28",
};

const initialize = async () => {
  vi.resetModules();
  const { dataLoader } = await import("..");
  await dataLoader.initialize();
  return dataLoader.getState();
};

describe("dataLoader.initialize — 로컬 데이터가 손상된 경우", () => {
  beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    getLocalMetadata.mockResolvedValue(STALE_METADATA);
    validateLocalData.mockResolvedValue(false);
  });

  it("다시 받은 뒤 로딩을 끝낸다", async () => {
    downloadCompleteDataset.mockResolvedValue({ totalRecords: 1 });
    expect(await initialize()).toMatchObject({ isLoading: false, isInitialized: true, hasError: false });
  });

  it("다시 받지 못하면 빈 화면 대신 오류를 알린다", async () => {
    downloadCompleteDataset.mockRejectedValue(new Error("offline"));
    expect(await initialize()).toMatchObject({ isLoading: false, isInitialized: false, hasError: true, error: "offline" });
  });
});
