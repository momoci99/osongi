"""기획서 3장의 정의만으로 단순 계산 B0·B1을 다시 구현해 2017~2021 오차를 잰다.

ml/features.py 와 ml/evaluate.py 를 가져오지 않는다. 판정 구간(2022~)은 읽는 즉시 버린다.
문서에 없는 세부는 여러 방식으로 계산해 차이를 본다.
사용(저장소 루트): ml/.venv/bin/python -B ml/review/reproduce_baselines.py
"""
import json
from collections import defaultdict
from datetime import date
from statistics import mean, median

YEARS = range(2017, 2022)
GRADES = ["grade1", "grade2", "grade3Stopped", "grade3Estimated", "gradeBelow", "mixedGrade"]


def load():
    out = []
    for r in json.load(open("public/auction-data/complete-dataset.json"))["data"]:
        d = date.fromisoformat(r["date"])
        if d.year > YEARS[-1]:
            continue
        for g in GRADES:
            q, p = r[g + "Quantity"], r[g + "UnitPrice"]
            if q > 0 and p > 0:
                out.append((d, r["union"], g, q, p))
    return out


ROWS = load()
assert max(r[0].year for r in ROWS) == 2021
TEST = [r for r in ROWS if r[0].year in YEARS]


def day_of_season(d):
    return (d - date(d.year, 9, 1)).days


def b0(fallback):
    """fallback=False 면 같은 조합·등급의 과거 기록이 없는 행은 None."""
    own, everyone = defaultdict(list), defaultdict(list)
    for d, u, g, _, p in ROWS:
        own[u, g].append((d.year, day_of_season(d), p))
        everyone[g].append((d.year, day_of_season(d), p))
    cache, preds = {}, []
    for d, u, g, _, _ in TEST:
        key = (d, u, g)
        if key not in cache:
            s = day_of_season(d)
            near = lambda xs: [p for y, t, p in xs if y < d.year and abs(t - s) <= 7]
            v = near(own[u, g])
            if not v and fallback:
                v = near(everyone[g]) or [p for y, _, p in everyone[g] if y < d.year]
            cache[key] = median(v) if v else None
        preds.append(cache[key])
    return preds


def market_prices(window, weighted):
    """(등급, 날짜) -> 같은 시즌 직전 window 거래일의 전국 가격. 그날은 넣지 않는다."""
    byday = defaultdict(list)
    for d, _, g, q, p in ROWS:
        byday[g, d].append((q, p))
    seasons = defaultdict(list)
    for g, d in sorted(byday):
        seasons[g, d.year].append(d)
    out = {}
    for (g, _), days in seasons.items():
        for i, d in enumerate(days):
            xs = [x for e in days[max(0, i - window):i] for x in byday[g, e]]
            if xs:
                out[g, d] = sum(q * p for q, p in xs) / sum(q for q, _ in xs) if weighted else median(p for _, p in xs)
    return out


def b1(window=5, weighted=True, by_grade=True, stat=median, fallback=None):
    """fallback 이 있으면 시즌 첫날은 그 예측을, 처음 보는 조합은 가격 차 1배를 쓴다."""
    market = market_prices(window, weighted)
    ratios = defaultdict(lambda: defaultdict(list))
    for d, u, g, _, p in ROWS:
        if (g, d) in market:
            ratios[(u, g) if by_grade else u][d.year].append(p / market[g, d])
    gap, preds = {}, []
    for i, (d, u, g, _, _) in enumerate(TEST):
        k = (u, g) if by_grade else u
        if (k, d.year) not in gap:
            v = [x for y, xs in ratios[k].items() if y < d.year for x in xs]
            gap[k, d.year] = stat(v) if v else (1.0 if fallback else None)
        m, r = market.get((g, d)), gap[k, d.year]
        preds.append(fallback[i] if m is None and fallback else m * r if m and r else None)
    return preds


def report(name, preds):
    errs = defaultdict(list)
    for (d, *_, p), x in zip(TEST, preds):
        if x is not None:
            errs[d.year].append(abs(x / p - 1))
    every = [e for v in errs.values() for e in v]
    per = " ".join(f"{y}:{median(errs[y]) * 100:6.2f}" for y in YEARS)
    print(f"{name:34s} {median(every) * 100:6.2f}%  {per}  제외 {len(TEST) - len(every)}행")


if __name__ == "__main__":
    print(f"시험 {len(TEST)}행")
    filled = b0(True)
    report("B0 과거 없으면 등급 전체로 대체", filled)
    report("B0 과거 없으면 제외", b0(False))
    report("B1 기준(5일·가중·조합x등급·중앙값)", b1(fallback=filled))
    report("B1 대체 없이 제외", b1())
    for w in (1, 3, 10):
        report(f"B1 직전 {w}거래일", b1(window=w, fallback=filled))
    report("B1 전국 시세를 단순 중앙값으로", b1(weighted=False, fallback=filled))
    report("B1 가격 차를 조합별로만", b1(by_grade=False, fallback=filled))
    report("B1 가격 차를 평균으로", b1(stat=mean, fallback=filled))
