import SeasonNetLab from "../labs/SeasonNetLab";

/** 3장. 층을 쌓으면 곡선이 된다 */
const LayersMakeCurves = () => (
  <>
    <h2>3. 층을 쌓으면 곡선이 된다</h2>
    <p>직선으로는 시즌 가격을 따라갈 수 없습니다. 초반에 비싸다가 뚝 떨어지고 다시 오르기 때문입니다. 해결책은 뜻밖에 단순합니다. <b>직선 여러 개를 만들고, 0보다 작은 부분을 잘라낸 뒤, 다시 더합니다.</b></p>
    <pre tabIndex={0}><code>{`const relu = (value) => Math.max(0, value);

const hidden = nodes.map(({ w, b }) => relu(w * day + b)); // 꺾인 선 여러 개
const price = sum(hidden.map((value, i) => value * out[i])) + outBias;`}</code></pre>
    <p><code>relu</code>가 핵심입니다. 자르지 않으면 직선을 아무리 더해도 직선입니다. 중간의 <code>hidden</code>을 <b>은닉층</b>, 그 한 칸을 <b>노드</b>(뉴런)라고 합니다. 이것이 신경망의 전부입니다.</p>
    <SeasonNetLab />
    <details><summary>노드가 1개일 때와 16개일 때는 무엇이 다른가요?</summary><p>노드 하나는 꺾이는 지점을 하나 만듭니다. 1개면 한 번만 꺾이고, 많으면 여러 번 꺾여 곡선처럼 보입니다. 시작값은 무작위라 운이 나쁘면 잘 못 배우기도 합니다. "다른 시작값으로"를 눌러 확인해 보세요. 그래서 우리 모델은 시작값이 다른 신경망 3개의 답을 평균 냅니다.</p></details>
  </>
);

export default LayersMakeCurves;
