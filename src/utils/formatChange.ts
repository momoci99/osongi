/** 부호에 맞는 화살표와 절댓값 텍스트 (예: "▲ 3.2%") */
const formatChange = (changePercent: number): string => {
  const magnitude = Math.abs(changePercent).toFixed(1);
  if (changePercent > 0) return `▲ ${magnitude}%`;
  if (changePercent < 0) return `▼ ${magnitude}%`;
  return `— ${magnitude}%`;
};

export default formatChange;
