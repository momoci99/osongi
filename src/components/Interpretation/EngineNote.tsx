import { useState } from "react";
import { Box, Button } from "@mui/material";
import type { RunResult } from "../../utils/interpretation/types";

type EngineNoteProps = {
  sampleCount: number;
  run: RunResult;
  measureCpu: () => Promise<number | null>;
};

const formatMs = (ms: number): string => `${ms < 10 ? ms.toFixed(1) : Math.round(ms).toLocaleString("ko-KR")}ms`;

/** 어느 장치로 얼마나 걸렸는지 알리고, GPU 라면 CPU 와 견줄 수 있게 한다 */
const EngineNote = ({ sampleCount, run, measureCpu }: EngineNoteProps) => {
  const [cpuMs, setCpuMs] = useState<number | null>(null);
  const [measuring, setMeasuring] = useState(false);
  const isGpu = run.device === "webgpu";

  const compare = async () => {
    setMeasuring(true);
    setCpuMs(await measureCpu().catch(() => null));
    setMeasuring(false);
  };

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 1.5, minHeight: 36, fontSize: "0.8125rem", color: "text.secondary" }}>
      <span>
        {`이 기기의 ${isGpu ? "GPU(WebGPU)" : "CPU"}에서 조건을 바꿔 가며 ${sampleCount.toLocaleString("ko-KR")}번 계산 · ${formatMs(run.elapsedMs)}`}
        {cpuMs === null ? "" : ` · CPU로는 ${formatMs(cpuMs)}`}
      </span>
      {isGpu && cpuMs === null ? (
        <Button size="small" onClick={compare} disabled={measuring} sx={{ fontWeight: 600 }}>
          {measuring ? "재는 중" : "CPU와 비교"}
        </Button>
      ) : null}
    </Box>
  );
};

export default EngineNote;
