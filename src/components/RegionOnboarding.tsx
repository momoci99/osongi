import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useSettingsStore } from "../stores/useSettingsStore";
import { AVAILABLE_REGIONS, REGION_ONBOARDING } from "../const/Common";
import { regionColor, type RegionName } from "../const/Regions";

/**
 * 첫 방문 지역 선택.
 * 시세를 가리는 다이얼로그 대신 화면 안에 두어, 고르지 않아도 전국 시세를 바로 볼 수 있다.
 */
const RegionOnboarding = () => {
  const hasCompletedOnboarding = useSettingsStore(
    (s) => s.hasCompletedOnboarding,
  );
  const setMyRegion = useSettingsStore((s) => s.setMyRegion);
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);

  if (hasCompletedOnboarding) return null;

  const handleSelect = (region: RegionName | null) => {
    setMyRegion(region);
    completeOnboarding();
  };

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-label="내 지역 선택"
      sx={(theme) => ({
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1.5,
        px: { xs: 2, sm: 2.5 },
        py: 1.5,
        mb: 2,
        borderRadius: "0.75rem",
        borderColor: alpha(theme.palette.primary.main, 0.4),
      })}
    >
      <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: "keep-all" }}>
        어느 지역의 시세를 먼저 볼까요?
      </Typography>
      <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 1 }}>
        {AVAILABLE_REGIONS.map((region) => (
          <Button
            key={region}
            variant="outlined"
            color="inherit"
            onClick={() => handleSelect(region)}
            startIcon={
              <Box
                sx={{
                  width: REGION_ONBOARDING.DOT_SIZE,
                  height: REGION_ONBOARDING.DOT_SIZE,
                  borderRadius: "50%",
                  bgcolor: regionColor(region),
                }}
              />
            }
            sx={{
              minHeight: REGION_ONBOARDING.TOUCH_HEIGHT,
              borderColor: "surface.borderStrong",
              borderRadius: "0.5rem",
            }}
          >
            {region}
          </Button>
        ))}
        <Button
          color="inherit"
          onClick={() => handleSelect(null)}
          sx={{
            minHeight: REGION_ONBOARDING.TOUCH_HEIGHT,
            color: "text.secondary",
          }}
        >
          전국 보기
        </Button>
      </Stack>
    </Paper>
  );
};

export default RegionOnboarding;
