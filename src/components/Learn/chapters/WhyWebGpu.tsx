import SourceLink from "../SourceLink";

/** 6장. WebGPU는 왜 빠른가 */
const WhyWebGpu = () => (
  <>
    <h2>6. WebGPU는 왜 빠른가</h2>
    <p>거래 34,739건을 계산하는 일은 서로 기다릴 필요가 없습니다. 1번 거래의 답이 2번 거래에 쓰이지 않으니까요. CPU의 자바스크립트는 하나씩 돌고, GPU는 수많은 거래를 동시에 처리합니다.</p>
    <pre tabIndex={0}><code>{`// 자바스크립트: 차례로
for (let sample = 0; sample < count; sample += 1) output[sample] = run(sample);

// WGSL: 같은 함수를 표본마다 하나씩, 한꺼번에
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3<u32>) {
  let sample = id.x;      // "나는 몇 번째 표본 담당인가"
  outputs[sample] = ...;
}`}</code></pre>
    <p>이 프로젝트를 만든 맥에서 GPU는 49ms, CPU는 1,068ms가 걸렸습니다. 다만 자료를 GPU로 보내고 받아 오는 시간이 있어서, 계산이 몇 건뿐이면 CPU가 더 빠를 수 있습니다.</p>
    <p>코드로 보기: 셰이더 <SourceLink path="src/utils/interpretation/usualPriceShader.ts" />, 자료를 보내고 받는 쪽 <SourceLink path="src/utils/interpretation/runOnGpu.ts" />. <SourceLink path="src/utils/interpretation/runOnCpu.ts" />와 나란히 열어 보면 같은 계산이라는 것이 보입니다.</p>
  </>
);

export default WhyWebGpu;
