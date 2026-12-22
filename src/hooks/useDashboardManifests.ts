import { useEffect, useState } from "react";
import { DailyDataScheme, type DailyDataType } from "../types/DailyData";
import type { WeeklyManifest } from "../types/data";

type DashboardManifests = {
  dailyData: DailyDataType;
  weeklyData: WeeklyManifest;
};

type UseDashboardManifestsReturn = {
  data: DashboardManifests | null;
};

/** daily / weekly manifest fetch */
const useDashboardManifests = (): UseDashboardManifestsReturn => {
  const [dailyData, setDailyData] = useState<DailyDataType | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyManifest | null>(null);

  useEffect(
    function initDailyData() {
      fetch("/auction-stats/daily-manifest.json")
        .then((res) => res.json())
        .then((data) => {
          const parsed = DailyDataScheme.safeParse(data);
          if (parsed.success) {
            setDailyData(parsed.data);
          } else {
            console.error("Failed to parse daily data:", parsed.error);
          }
        })
        .catch((err) => console.error("Error fetching daily data:", err));
    },
    [],
  );

  useEffect(
    function initWeeklyData() {
      fetch("/auction-stats/weekly-manifest.json")
        .then((res) => res.json())
        .then((data) => setWeeklyData(data))
        .catch((err) => console.error("Error fetching weekly data:", err));
    },
    [],
  );

  const data = dailyData && weeklyData ? { dailyData, weeklyData } : null;

  return { data };
};

export default useDashboardManifests;
