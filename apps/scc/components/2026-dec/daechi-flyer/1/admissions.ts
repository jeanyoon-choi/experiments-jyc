// Where the report gets in. The ladder is 대치720's "2026학년도 정시 결과
// 백분위별 대학" (2026-03-16), its 인문계열 column, since the report's subjects
// are 확률과 통계 and 사회탐구: the universities one could apply to at each
// 국·수·탐 백분위 평균. The table itself notes it runs below 대학어디가's 70% cuts.
// Its top row, 98, lists 의예과 as the minimum; it has no row under 76.
//
// The table stops there and the report does not. 99 is filled in as 서울대
// 의예과, above the minimum, and once every 백분위 is 100 the average
// can say nothing more, so `BEYOND` is read off the 국·수·탐 등급 평균 the sheet
// goes on printing (0, −1, −2 …). Every row of `BEYOND` is invented.

import { cellOf, COLUMNS } from "./report";

const LADDER: readonly (readonly [number, string])[] = [
  [99, "서울대 의예과"],
  [98, "의예과"],
  [97, "서울대 상경"],
  [96, "서울대"],
  [95, "고려대·연세대 상경"],
  [94, "고려대·연세대"],
  [93, "서강대 상경·성균관대"],
  [92, "서강대·한양대"],
  [90, "중앙대·경희대·시립대"],
  [87, "한국외대·건국대·동국대"],
  [85, "국민대·숭실대·세종대"],
  [82, "광운대·명지대"],
  [81, "상명대·가천대"],
  [79, "가톨릭대·경기대"],
  [76, "충북대·강원대"],
];

/** 국·수·탐 백분위 평균 as printed on the report: 국어, 수학 and the mean of the two 탐구. */
export function averageOf(grades: readonly number[]) {
  const percentile = (key: string) => {
    const index = COLUMNS.findIndex((column) => column.key === key);
    return Number(cellOf(COLUMNS[index], grades[index]).percentile);
  };
  return (percentile("korean") + percentile("math") + (percentile("inquiry-a") + percentile("inquiry-b")) / 2) / 3;
}

/** The universities the table lists at that average, or null under its last row. */
export const placeOf = (average: number) => LADDER.find(([floor]) => average >= floor)?.[1] ?? null;

// What a report past the scale gets, by the 등급 평균 it has reached or passed;
// each is the whole line of the banner. A report arrives here with its 평균
// already between 0 and about −2, the weaker areas having had to reach 100 too.
const BEYOND: readonly (readonly [number, string])[] = [
  [0, "서울대 의예과 수석 합격!"],
  [-2, "하버드 의대 동시 합격!"],
  [-3, "MIT·스탠퍼드 전액 장학!"],
  [-4, "옥스퍼드 무시험 입학!"],
  [-5, "하버드 총장 삼고초려!"],
  [-7, "일론 머스크 발탁!"],
  [-9, "뉴럴링크 수석 과학자 임명!"],
  [-11, "대치동 일타강사 연봉 300억!"],
  [-13, "교육부 장관 임명!"],
  [-15, "수능 출제위원장 위촉!"],
  [-18, "노벨상 6개 부문 석권!"],
  [-21, "필즈상 최연소 수상!"],
  [-25, "UN 사무총장 추대!"],
  [-30, "화성 이주 1호 선발!"],
  [-35, "화성 초대 총독 취임!"],
  [-42, "초지능 AI가 과외 요청!"],
  [-50, "은하연합대 수석 입학!"],
  [-60, "외계 문명 국비 유학!"],
  [-75, "평행우주 서울대 동시 합격!"],
  [-90, "우주 재시작 권한 획득!"],
  [-100, "측정 불가 · 평가원 폐업!"],
];

// U+2212, as the report prints a 등급 under zero.
const signed = (value: number) => (value < 0 ? `−${-value}` : `${value}`);

/** 국·수·탐 등급 평균, weighed as the 백분위 평균 is. */
function positionOf(grades: readonly number[]) {
  const at = (key: string) => grades[COLUMNS.findIndex((column) => column.key === key)];
  return (at("korean") + at("math") + (at("inquiry-a") + at("inquiry-b")) / 2) / 3;
}

/** The banner for a report: the figure it is judged by and the line under it. */
export function standingOf(grades: readonly number[]) {
  const average = averageOf(grades);
  const position = positionOf(grades);
  // `BEYOND` runs downward, so the last row reached is the furthest.
  const beyond = average >= 100 ? BEYOND.findLast(([ceiling]) => position <= ceiling) : undefined;
  if (beyond) return { measure: `국수탐 등급 평균 ${signed(Math.round(position) + 0)}`, line: beyond[1] };
  const place = placeOf(average);
  return { measure: `국수탐 백분위 평균 ${Math.round(average)}`, line: place ? `${place} 합격!` : "지원 가능 대학 표에 없음" };
}
