import { Box, ButtonBase } from "@mui/material";
import { styled } from "@mui/material/styles";
import ScrollFade from "../common/ScrollFade";
import { DASHBOARD_LAYOUT } from "../../const/DashboardLayout";
import { ANALYSIS_TEMPLATES, type AnalysisTemplateId } from "../../utils/analysisQuery/templates";

type TemplateBarProps = {
  activeId: AnalysisTemplateId | null;
  onSelect: (id: AnalysisTemplateId) => void;
  /** 호버·포커스 시 결과를 미리 계산 */
  onPrefetch?: (id: AnalysisTemplateId) => void;
};

/**
 * 글자 탭 — styled로 스타일을 한 번만 직렬화.
 * 선택 표시에는 전환 효과를 두지 않는다 — 누른 즉시 바뀌어야 반응이 빠르게 느껴진다.
 */
const TemplateTab = styled(ButtonBase, { shouldForwardProp: (prop) => prop !== "active" })<{ active: boolean }>(
  ({ theme, active }) => ({
    flexShrink: 0,
    minHeight: DASHBOARD_LAYOUT.TOUCH_HEIGHT,
    fontFamily: "inherit",
    fontSize: "1.25rem",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    whiteSpace: "nowrap",
    color: active ? theme.palette.text.primary : theme.palette.text.disabled,
    "&:hover": { color: active ? theme.palette.text.primary : theme.palette.text.secondary },
    "&.Mui-focusVisible": { outline: `2px solid ${theme.palette.text.primary}`, borderRadius: 4 },
  }),
);

/**
 * 질문 템플릿 — 탐색기 상태를 한 번에 세팅하는 단축키.
 * 고른 템플릿이 답하는 질문을 옆에 문장으로 보여 준다. 조건을 바꾸면 직접 고른 조건으로 본다.
 */
const TemplateBar = ({ activeId, onSelect, onPrefetch }: TemplateBarProps) => (
  <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", columnGap: 4 }}>
    <ScrollFade
      component="nav"
      aria-label="질문 템플릿"
      sx={{ display: "flex", gap: 3, overflowX: "auto", scrollbarWidth: "none" }}
    >
      {ANALYSIS_TEMPLATES.map((template) => (
        <TemplateTab
          key={template.id}
          active={template.id === activeId}
          onClick={() => onSelect(template.id)}
          onPointerEnter={() => onPrefetch?.(template.id)}
          onFocus={() => onPrefetch?.(template.id)}
          aria-pressed={template.id === activeId}
          title={template.question}
        >
          {template.label}
        </TemplateTab>
      ))}
    </ScrollFade>
    <Box component="p" sx={{ m: 0, color: "text.secondary" }}>
      {ANALYSIS_TEMPLATES.find(({ id }) => id === activeId)?.question ?? "직접 고른 조건으로 보고 있습니다."}
    </Box>
  </Box>
);

export default TemplateBar;
