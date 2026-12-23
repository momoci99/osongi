import SourceLink from "../SourceLink";

/** 8장. 낱말 정리와 다음 연습 */
const WordsAndPractice = () => (
  <>
    <h2>8. 낱말 정리와 다음 연습</h2>
    <div className="scroll"><table><tbody>
    <tr><th>낱말</th><th>쉬운 뜻</th></tr>
    <tr><td>파라미터</td><td>학습으로 찾아내는 숫자. 가중치와 편향</td></tr>
    <tr><td>손실</td><td>얼마나 틀렸는지 나타내는 숫자 하나</td></tr>
    <tr><td>기울기</td><td>파라미터를 조금 키우면 손실이 얼마나 느는지</td></tr>
    <tr><td>학습률</td><td>한 번에 고치는 크기</td></tr>
    <tr><td>활성화 함수</td><td>직선을 꺾어 주는 함수. 여기서는 relu</td></tr>
    <tr><td>에폭</td><td>학습 자료를 처음부터 끝까지 한 번 보는 것. 우리 모델은 6번</td></tr>
    <tr><td>추론</td><td>학습이 끝난 모델로 답을 내는 것. 브라우저가 하는 일</td></tr>
    </tbody></table></div>
    <h3>직접 해볼 연습</h3>
    <ol>
    <li><b>읽기:</b> <SourceLink path="src/utils/interpretation/runOnCpu.ts" />를 열고 3장의 <code>hidden</code>과 <code>relu</code>에 해당하는 줄을 찾아보세요.</li>
    <li><b>만들기:</b> 빈 파일에 2장의 반복문을 직접 써서 <code>y = 3x + 1</code>을 따르는 점 10개로 w와 b를 찾아보세요. 3과 1에 가까워지면 성공입니다.</li>
    <li><b>바꾸기:</b> <SourceLink path="src/utils/interpretation/usualPriceShader.ts" />의 <code>max(sum, 0.0)</code>을 <code>sum</code>으로 바꾸고 화면을 보세요. relu가 사라지면 가격이 어떻게 되나요? 확인한 뒤 되돌려 놓으세요.</li>
    </ol>
    <p>판정 과정의 전체 기록은 <SourceLink path="docs/planning/chart-interpretation-model-2026-12.md" />에 있습니다.</p>
  </>
);

export default WordsAndPractice;
