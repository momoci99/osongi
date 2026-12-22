/** 원 단위 소수점은 의미가 없고 폭만 차지하므로 정수로 반올림해 표기한다 */
const formatWon = (value: number): string =>
  Math.round(value).toLocaleString("ko-KR");

export default formatWon;
