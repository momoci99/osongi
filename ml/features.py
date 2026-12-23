"""공판 자료를 모델 입력으로 바꾼다. src/utils/interpretation/features.ts 와 같은 계산을 해야 한다."""
import json
from collections import defaultdict
from datetime import date as Date
import numpy as np

GRADES = ["grade1", "grade2", "grade3Stopped", "grade3Estimated", "gradeBelow", "mixedGrade"]
MARKET_DAYS = {"marketPrice": 1, "marketPrice5": 5}  # 최근 전국 시세에 쓰는 직전 거래일 수
OWN_AGE_LIMIT = 10  # 직전 거래가 이보다 오래됐으면 같은 것으로 본다 (일)
SEASON_ORIGIN = (9, 1)  # 시기 기준일
GROUPS = ["season", "place", "ownQuantity", "marketQuantity", "marketPrice"]


def load_rows(path):
    rows = []
    for r in json.load(open(path))["data"]:
        for gi, g in enumerate(GRADES):
            q, p = r[g + "Quantity"], r[g + "UnitPrice"]
            if q > 0 and p > 0:
                rows.append((r["date"], r["region"], r["union"], gi, q, p))
    rows.sort()
    return rows


def season_day(d):
    y, m, dd = map(int, d.split("-"))
    return (Date(y, m, dd) - Date(y, *SEASON_ORIGIN)).days


def build(rows, unions, regions):
    """행마다 조건 다섯 묶음과 등급, 정답(로그 단가)을 만든다."""
    market = defaultdict(lambda: [0.0, 0.0])  # (연도, 등급, 날짜) -> 금액, 물량
    total = defaultdict(float)
    for d, _, _, g, q, p in rows:
        m = market[(d[:4], g, d)]
        m[0] += q * p
        m[1] += q
        total[d] += q
    days = defaultdict(list)
    for y, g, d in sorted(market):
        days[(y, g)].append(d)

    recent = {}
    for (y, g), ds in days.items():
        for i, d in enumerate(ds):
            for key, count in MARKET_DAYS.items():
                prev = ds[max(0, i - count):i]
                amount = sum(market[(y, g, x)][0] for x in prev)
                quantity = sum(market[(y, g, x)][1] for x in prev)
                recent[(key, g, d)] = np.log(amount / quantity) if quantity > 0 else np.nan

    change = {}  # 직전 거래일 대비 전국 물량 변화 (로그)
    for (y, g), ds in days.items():
        for i, d in enumerate(ds):
            change[(g, d)] = np.log(market[(y, g, d)][1] / market[(y, g, ds[i - 1])][1]) if i else np.nan
    every = sorted(total)
    total_change = {d: np.log(total[d] / total[p]) if p and p[:4] == d[:4] else np.nan
                    for p, d in zip([None] + every, every)}

    # 같은 시즌 그 조합·등급의 직전 거래: 직전 전국 시세와의 차이, 며칠 전인지
    own_gap, own_age, last = [], [], {}
    for d, _, u, g, q, p in rows:
        before = last.get((d[:4], u, g))
        own_gap.append(np.log(before[1]) - recent[("marketPrice", g, d)] if before else np.nan)
        own_age.append(season_day(d) - season_day(before[0]) if before else np.nan)
        last[(d[:4], u, g)] = (d, p)

    ui = {u: i for i, u in enumerate(unions)}
    ri = {r: i for i, r in enumerate(regions)}
    n = len(rows)
    out = dict(
        season=np.array([season_day(r[0]) for r in rows], float),
        union=np.array([ui[r[2]] for r in rows]),
        region=np.array([ri[r[1]] for r in rows]),
        grade=np.array([r[3] for r in rows]),
        ownQuantity=np.log([r[4] for r in rows]),
        gradeQuantity=np.log([market[(r[0][:4], r[3], r[0])][1] for r in rows]),
        totalQuantity=np.log([total[r[0]] for r in rows]),
        **{k: np.array([recent[(k, r[3], r[0])] for r in rows]) for k in MARKET_DAYS},
        ownPriceGap=np.array(own_gap),
        ownPriceAge=np.array(own_age),
        gradeChange=np.array([change[(r[3], r[0])] for r in rows]),
        totalChange=np.array([total_change[r[0]] for r in rows]),
        year=np.array([int(r[0][:4]) for r in rows]),
        y=np.log([r[5] for r in rows]),
    )
    assert all(len(v) == n for v in out.values())
    return out


def encode(f, mask, n_unions, n_regions, stats, relative=True, own=False):
    """신경망 입력 행렬. 최근 시세가 없으면(시즌 첫날) 0과 '없음' 표시를 넣는다."""
    grade = np.eye(len(GRADES))[f["grade"][mask]]
    union = np.eye(n_unions)[f["union"][mask]]
    region = np.eye(n_regions)[f["region"][mask]]
    day = (f["season"][mask] - 30) / 20
    z = lambda k: ((f[k][mask] - stats[k][0]) / stats[k][1])[:, None]
    base = stats["gradePrice"][f["grade"][mask]]
    mp = f["marketPrice"][mask] - base
    missing = np.isnan(mp)
    return np.concatenate([
        grade, day[:, None], (day ** 2)[:, None], union, region,
        z("ownQuantity"),
        *([np.nan_to_num(f[k][mask])[:, None] for k in ("gradeChange", "totalChange")] if relative
          else [z("gradeQuantity"), z("totalQuantity")]),
        np.where(missing, 0, mp)[:, None],
        np.where(missing, 0, f["marketPrice5"][mask] - f["marketPrice"][mask])[:, None], missing[:, None].astype(float),
        *([np.nan_to_num(f["ownPriceGap"][mask])[:, None],
           np.nan_to_num(np.minimum(f["ownPriceAge"][mask], OWN_AGE_LIMIT) / OWN_AGE_LIMIT, nan=1.0)[:, None],
           np.isnan(f["ownPriceGap"][mask])[:, None].astype(float)] if own else []),
    ], 1).astype(np.float32)


def fit_stats(f, mask):
    s = {k: (float(f[k][mask].mean()), float(f[k][mask].std())) for k in ["ownQuantity", "gradeQuantity", "totalQuantity"]}
    s["gradePrice"] = np.array([f["y"][mask & (f["grade"] == g)].mean() for g in range(len(GRADES))])
    return s
