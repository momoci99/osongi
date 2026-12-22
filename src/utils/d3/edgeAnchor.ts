/** 첫·끝 글자가 그래프 밖으로 나가지 않게 안쪽으로 맞추는 text-anchor */
export const edgeAnchor = (index: number, count: number): string => {
  if (index === 0) return "start";
  return index === count - 1 ? "end" : "middle";
};
