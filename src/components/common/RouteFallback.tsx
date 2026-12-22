import { Container, Skeleton } from "@mui/material";
import { CHART_LAYOUT } from "../../const/Numbers";

/** 분리된 페이지 코드를 받는 동안의 골격. 푸터가 위로 튀지 않게 높이를 잡아 둔다 */
const RouteFallback = () => (
  <Container maxWidth="xl" aria-busy="true" sx={{ py: 3, minHeight: "60vh" }}>
    <Skeleton variant="text" width={220} height={44} />
    <Skeleton
      variant="rounded"
      height={CHART_LAYOUT.DEFAULT_HEIGHT}
      sx={{ mt: 2 }}
    />
  </Container>
);

export default RouteFallback;
