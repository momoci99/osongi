import ShapleyLab from "../labs/ShapleyLab";
import SourceLink from "../SourceLink";

/** 7장. 왜 이 값이 나왔는지 나누기 */
const SplittingReasons = () => (
  <>
    <h2>7. 왜 이 값이 나왔는지 나누기</h2>
    <p>신경망 안의 숫자 6,913개를 봐도 이유는 보이지 않습니다. 대신 밖에서 실험합니다. <b>입력을 하나씩 바꿔 끼우고 답이 얼마나 달라지는지 잽니다.</b></p>
    <p>문제는 순서입니다. 함께 있어야 효과가 나는 입력은 먼저 넣느냐 나중에 넣느냐에 따라 몫이 달라집니다. 그래서 가능한 순서를 모두 해 보고 평균 냅니다. 이것이 <b>섀플리 값</b>입니다.</p>
    <ShapleyLab />
    <p>오송이에서는 입력을 여섯 묶음으로 나눠 64가지 조합을 만들고, 조합마다 다른 거래 32건을 섞습니다. 하루 하나를 설명하는 데 2,048번 계산하므로 GPU가 쓸모 있습니다. 화면의 "계산 자세히 보기"가 이 결과입니다.</p>
    <p><b>주의:</b> 이 값은 모델이 그 입력에 얼마나 기댔는지입니다. 현실의 원인이라는 뜻은 아닙니다.</p>
    <p>코드로 보기: <SourceLink path="src/utils/interpretation/attribution.ts" /></p>
  </>
);

export default SplittingReasons;
