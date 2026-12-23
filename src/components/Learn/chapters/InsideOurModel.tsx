import SourceLink from "../SourceLink";

/** 4장. 오송이 모델 뜯어보기 */
const InsideOurModel = () => (
  <>
    <h2>4. 오송이 모델 뜯어보기</h2>
    <p>3장의 신경망과 원리는 같고 크기만 다릅니다. 입력이 41개, 은닉층이 두 개입니다.</p>
    <pre tabIndex={0}><code>{`입력 41개 → 노드 64개 → 노드 64개 → 숫자 1개`}</code></pre>
    <h3>입력 41개는 무엇인가</h3>
    <p>신경망은 "양양"이라는 글자를 모릅니다. 그래서 조합마다 칸을 하나씩 두고 해당하는 칸만 1로 켭니다. 이것을 <b>원-핫 인코딩</b>이라고 합니다. 체크박스 목록을 떠올리면 됩니다.</p>
    <div className="scroll"><table><tbody>
    <tr><th>칸 수</th><th>내용</th><th>예</th></tr>
    <tr><td>6</td><td>등급</td><td>1등품 → <code>[1,0,0,0,0,0]</code></td></tr>
    <tr><td>2</td><td>시즌 중 날짜, 그 제곱</td><td>9월 1일부터 센 날</td></tr>
    <tr><td>21 + 3</td><td>조합, 지역</td><td>양양 칸과 강원 칸만 1</td></tr>
    <tr><td>3</td><td>그 거래의 물량, 전국 물량의 변화 두 가지</td><td>직전 거래일보다 늘었나</td></tr>
    <tr><td>3</td><td>직전 전국 시세, 최근 5거래일 시세, 없음 표시</td><td>130만원</td></tr>
    <tr><td>3</td><td>그 조합의 직전 가격, 며칠 전인지, 없음 표시</td><td>151만원, 1일 전</td></tr>
    </tbody></table></div>
    <h3>파일 크기로 검산하기</h3>
    <p>노드 하나는 입력마다 가중치 하나와 편향 하나를 가집니다. 세어 보면 배포한 파일 크기와 딱 맞습니다.</p>
    <pre tabIndex={0}><code>{`첫 층   41 × 64 + 64 = 2,688
둘째 층 64 × 64 + 64 = 4,160
마지막  64 ×  1 +  1 =    65
합계                   6,913개

6,913개 × 신경망 3개 × 2바이트 = 41,478바이트 (2026.bin의 크기)`}</code></pre>
    <h3>한 가지 요령: 전체가 아니라 차이를 맞힌다</h3>
    <p>모델은 "160만원"을 직접 맞히지 않습니다. <b>직전 전국 시세보다 얼마나 높을지</b>를 맞히고, 거기에 시세를 더합니다. 해마다 가격 수준이 크게 달라도 "시세의 1.07배" 같은 관계는 비교적 비슷하기 때문입니다. 가격에 로그를 씌운 것도 그래서입니다. 로그를 쓰면 배수가 덧셈으로 바뀝니다.</p>
    <p>코드로 보기: 입력 만들기 <SourceLink path="src/utils/interpretation/encodeConditions.ts" />, 계산 <SourceLink path="src/utils/interpretation/runOnCpu.ts" />. <SourceLink path="src/utils/interpretation/runOnCpu.ts" />는 50줄 남짓이고 3장의 코드와 구조가 같습니다. 학습은 파이썬이 맡습니다(<SourceLink path="ml/evaluate.py" />의 <code>train</code>).</p>
  </>
);

export default InsideOurModel;
