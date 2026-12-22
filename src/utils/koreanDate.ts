/** "2026-10-30" → "10월 30일" */
const koreanDate = (date: string): string =>
  `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일`;

export default koreanDate;
