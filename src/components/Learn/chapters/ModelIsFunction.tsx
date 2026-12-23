import LineLab from "../labs/LineLab";

/** 1장. 모델은 함수다 */
const ModelIsFunction = () => (
  <>
    <h2>1. 모델은 함수다</h2>
    <p>컴포넌트가 props를 받아 화면을 돌려주듯, 모델은 숫자를 받아 숫자를 돌려줍니다. 가장 간단한 모델은 이것입니다.</p>
    <pre tabIndex={0}><code>{`const predict = (previousPrice) => w * previousPrice + b;`}</code></pre>
    <p><code>w</code>와 <code>b</code>는 사람이 정하지 않고 자료에서 찾아낼 숫자입니다. <code>w</code>를 <b>가중치</b>, <code>b</code>를 <b>편향</b>이라고 부르고, 둘을 합쳐 <b>파라미터</b>라고 합니다.</p>
    <LineLab />
    <p>방금 하신 일이 바로 <b>학습</b>입니다. 다음 장에서는 이것을 코드에 맡깁니다.</p>
  </>
);

export default ModelIsFunction;
