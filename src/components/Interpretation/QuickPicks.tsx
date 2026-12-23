import { Box, Button } from "@mui/material";
import { findNotableDays } from "../../utils/interpretation/facts";
import type { DateSelection, SeasonDay } from "../../utils/interpretation/season";

type QuickPicksProps = { days: SeasonDay[]; selection: DateSelection; onSelect: (selection: DateSelection) => void };

/** 어디를 눌러 볼지 모를 때 고르는 바로가기 */
const QuickPicks = ({ days, selection, onSelect }: QuickPicksProps) => {
  const notable = findNotableDays(days);
  if (!notable) return null;
  const oneDay = (date: string): DateSelection => ({ start: date, end: date });
  const picks = [
    { label: "가장 비쌌던 날", range: oneDay(notable.highest) },
    { label: "가장 크게 움직인 날", range: oneDay(notable.movedMost) },
    { label: "보통과 가장 달랐던 날", range: oneDay(notable.mostUnusual) },
    { label: "시즌 전체", range: { start: days[0].date, end: days[days.length - 1].date } },
  ];
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
      {picks.map(({ label, range }) => {
        const active = range.start === selection.start && range.end === selection.end;
        return (
          <Button
            key={label}
            onClick={() => onSelect(range)}
            aria-pressed={active}
            sx={{
              minHeight: 40,
              px: 1.75,
              borderRadius: "10px",
              fontWeight: 600,
              color: active ? "primary.main" : "text.secondary",
              boxShadow: (theme) => `inset 0 0 0 1px ${active ? theme.palette.primary.main : theme.palette.surface.borderStrong}`,
            }}
          >
            {label}
          </Button>
        );
      })}
    </Box>
  );
};

export default QuickPicks;
