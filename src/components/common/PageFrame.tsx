import type { ReactNode } from "react";
import { Box, Container, type Breakpoint } from "@mui/material";
import { TEST_IDS } from "../../test-ids";

type PageFrameProps = {
  children: ReactNode;
  /** 데이터가 붙은 뒤에만 준비 완료 표식을 단다 */
  ready?: boolean;
  maxWidth?: Breakpoint;
};

/** 카드 상자 없이 내비게이션과 이어지는 한 장의 바탕. 아래 음수 여백은 푸터의 위 여백을 덮는다 */
const PageFrame = ({ children, ready = false, maxWidth = "lg" }: PageFrameProps) => (
  <Box component="main" sx={{ minWidth: 0, bgcolor: "background.paper", mb: -8, pb: { xs: 7, md: 10 } }}>
    <Container
      maxWidth={maxWidth}
      data-testid={ready ? TEST_IDS.APP_CONTENT : undefined}
      sx={{ pt: { xs: 1, md: 3 } }}
    >
      {children}
    </Container>
  </Box>
);

export default PageFrame;
