import { Box, MenuItem, Select } from "@mui/material";
import { AVAILABLE_REGIONS, GRADE_OPTIONS, REGION_UNION_MAP } from "../../const/Common";
import headerSelectSx from "../Dashboard/headerSelectSx";
import type { InterpretTarget } from "../../hooks/useInterpretationSeason";
import type { GradeKey } from "../../utils/analysisQuery/types";
import type { Scope } from "../../utils/interpretation/season";

type InterpretFiltersProps = {
  years: number[];
  target: InterpretTarget;
  onYearChange: (year: number) => void;
  onScopeChange: (scope: Scope) => void;
  onGradeChange: (grade: GradeKey) => void;
};

const NATIONAL = "전국";
const WHOLE_REGION = "지역 전체";

/** 시즌, 지역, 조합, 등급 고르기 */
const InterpretFilters = ({ years, target, onYearChange, onScopeChange, onGradeChange }: InterpretFiltersProps) => {
  const { region, union } = target.scope;
  const unions = region ? (REGION_UNION_MAP[region as keyof typeof REGION_UNION_MAP] ?? []) : [];
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
      <Select value={target.year} onChange={(event) => onYearChange(Number(event.target.value))} inputProps={{ "aria-label": "시즌" }} sx={headerSelectSx}>
        {[...years].reverse().map((year) => <MenuItem key={year} value={year}>{year} 시즌</MenuItem>)}
      </Select>
      <Select
        value={region ?? NATIONAL}
        onChange={(event) => onScopeChange({ region: event.target.value === NATIONAL ? null : event.target.value, union: null })}
        inputProps={{ "aria-label": "지역" }}
        sx={headerSelectSx}
      >
        {[NATIONAL, ...AVAILABLE_REGIONS].map((name) => <MenuItem key={name} value={name}>{name}</MenuItem>)}
      </Select>
      {region ? (
        <Select
          value={union ?? WHOLE_REGION}
          onChange={(event) => onScopeChange({ region, union: event.target.value === WHOLE_REGION ? null : event.target.value })}
          inputProps={{ "aria-label": "조합" }}
          sx={headerSelectSx}
        >
          {[WHOLE_REGION, ...unions].map((name) => <MenuItem key={name} value={name}>{name}</MenuItem>)}
        </Select>
      ) : null}
      <Select value={target.grade} onChange={(event) => onGradeChange(event.target.value)} inputProps={{ "aria-label": "등급" }} sx={headerSelectSx}>
        {GRADE_OPTIONS.map(({ value, label }) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
      </Select>
    </Box>
  );
};

export default InterpretFilters;
