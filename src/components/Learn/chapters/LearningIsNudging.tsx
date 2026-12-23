import DescentLab from "../labs/DescentLab";

/** 2장. 학습은 숫자를 조금씩 고치는 일이다 */
const LearningIsNudging = () => (
  <>
    <h2>2. 학습은 숫자를 조금씩 고치는 일이다</h2>
    <p>먼저 "얼마나 틀렸나"를 숫자 하나로 만듭니다. 이것이 <b>손실</b>(loss)입니다. 여기서는 틀린 크기를 제곱해 평균 냅니다. 그다음 손실이 줄어드는 방향으로 w와 b를 조금 옮깁니다. 이 일을 반복합니다.</p>
    <pre tabIndex={0}><code>{`for (const [x, y] of trades) {
  const error = w * x + b - y;      // 얼마나 틀렸나
  gradW += (2 * error * x) / n;     // w를 키우면 손실이 얼마나 느나
  gradB += (2 * error) / n;         // b를 키우면 손실이 얼마나 느나
}
w -= learningRate * gradW;          // 느는 쪽의 반대로 조금
b -= learningRate * gradB;`}</code></pre>
    <p><code>gradW</code>를 <b>기울기</b>(gradient)라고 합니다. 안개 낀 산에서 발밑의 경사만 보고 내려가는 것과 같아서, 이 방법을 <b>경사 하강법</b>이라고 합니다. 한 걸음의 크기가 <b>학습률</b>입니다.</p>
    <DescentLab />
    <details><summary>학습률이 너무 크면 왜 망가지나요?</summary><p>골짜기 바닥을 지나쳐 반대편 더 높은 곳에 내려앉기 때문입니다. 다음 걸음은 더 가팔라서 더 멀리 튑니다. 이것을 <b>발산</b>이라고 합니다. 너무 작으면 망가지지는 않지만 오래 걸립니다.</p></details>
  </>
);

export default LearningIsNudging;
