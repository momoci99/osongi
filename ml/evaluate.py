"""단순 계산 B0~B2 와 신경망을 연도별로 비교한다. 사용: evaluate.py dev | judge"""
import sys, json
import multiprocessing as mp
from concurrent.futures import ProcessPoolExecutor, as_completed
import numpy as np, torch
from features import *
torch.set_num_threads(1)  # 연도·설정별로 프로세스를 나눠 돌린다
rows = load_rows("public/auction-data/complete-dataset.json")
U = sorted({r[2] for r in rows}); R = sorted({r[1] for r in rows})
F = build(rows, U, R); Y = F["y"]; YEAR = F["year"]
err = lambda p, t: np.abs(np.exp(p - t) - 1)

def b0(tr, te):
    out = []
    for i in np.where(te)[0]:
        near = tr & (F["grade"] == F["grade"][i]) & (np.abs(F["season"] - F["season"][i]) <= 7)
        own = near & (F["union"] == F["union"][i])
        use = own if own.any() else near if near.any() else tr & (F["grade"] == F["grade"][i])
        out.append(np.median(Y[use]))
    return np.array(out)

def b1(tr, te):
    prem = Y - F["marketPrice"]; ok = tr & ~np.isnan(prem); out = []
    fallback = b0(tr, te)
    for k, i in enumerate(np.where(te)[0]):
        if np.isnan(F["marketPrice"][i]): out.append(fallback[k]); continue
        own = ok & (F["grade"] == F["grade"][i]) & (F["union"] == F["union"][i])
        out.append(F["marketPrice"][i] + (np.median(prem[own]) if own.any() else 0))
    return np.array(out)

def anchored(tr, te, relative=True, premium=False):
    """맞힐 값을 '직전 전국 시세와의 차이'로 바꾼다. 시세가 없으면 등급 평균과의 차이."""
    s = fit_stats(F, tr); a, b = (encode(F, m, len(U), len(R), s, relative) for m in (tr, te))
    base = np.where(np.isnan(F["marketPrice"]), s["gradePrice"][F["grade"]], F["marketPrice"])
    if premium:  # 조합별 과거 가격 차까지 더한 B1 에서 출발한다
        ok = tr & ~np.isnan(F["marketPrice"]); gap = Y - F["marketPrice"]; base = base.copy()
        for g in range(len(GRADES)):
            for u in range(len(U)):
                m = (F["grade"] == g) & (F["union"] == u)
                if (ok & m).any(): base[m & ~np.isnan(F["marketPrice"])] += np.median(gap[ok & m])
    return a, (Y - base)[tr], b, base[te]

def b2(tr, te):
    a, t, b, base = anchored(tr, te); a = np.c_[a, np.ones(len(a))]; b = np.c_[b, np.ones(len(b))]
    return b @ np.linalg.solve(a.T @ a + np.eye(a.shape[1]), a.T @ t) + base

def net(tr, te, h=32, wd=1e-2, drop=.1, ep=60, md=.2, seeds=3, relative=True, premium=False):
    a, t, b, base = anchored(tr, te, relative, premium); a, t, b = map(lambda v: torch.tensor(v, dtype=torch.float32), (a, t, b)); ps = []
    for sd in range(seeds):
        torch.manual_seed(sd); d = a.shape[1]
        m = torch.nn.Sequential(torch.nn.Linear(d, h), torch.nn.ReLU(), torch.nn.Dropout(drop), torch.nn.Linear(h, h), torch.nn.ReLU(), torch.nn.Dropout(drop), torch.nn.Linear(h, 1))
        opt = torch.optim.AdamW(m.parameters(), 3e-3, weight_decay=wd); bs = 256; steps = ep * (len(a) // bs + 1)
        sch = torch.optim.lr_scheduler.OneCycleLR(opt, 6e-3, total_steps=steps)
        for _ in range(ep):
            for ix in torch.randperm(len(a)).split(bs):
                x = a[ix]
                if md:  # 최근 시세가 없는 날도 배우도록 일부를 가린다
                    x = x.clone(); hide = torch.rand(len(x)) < md; x[hide, -3:] = torch.tensor([0., 0., 1.])
                loss = torch.nn.functional.smooth_l1_loss(m(x)[:, 0], t[ix], beta=.1)
                opt.zero_grad(); loss.backward(); opt.step(); sch.step()
        m.eval()
        with torch.no_grad(): ps.append(m(b)[:, 0].numpy())
    return np.mean(ps, 0) + base

WORKERS = 3
METHODS = dict(B0=b0, B1=b1, B2=b2, net=net)

def task(job):
    label, name, cfg, y = job
    return label, y, err(METHODS[name](YEAR < y, YEAR == y, **cfg), Y[YEAR == y])

def run(years, configs):
    """configs: 이름 -> (방법, 설정). 연도와 설정을 프로세스 4개에 나눈다."""
    res = {k: {} for k in configs}
    # macOS 에서 torch 를 쓴 뒤 fork 하면 자식이 죽는다. spawn 을 쓰고, 죽으면 기다리지 않고 오류를 낸다
    with ProcessPoolExecutor(WORKERS, mp_context=mp.get_context("spawn")) as pool:
        jobs = [pool.submit(task, (k, n, c, y)) for k, (n, c) in configs.items() for y in years]
        for job in as_completed(jobs):
            k, y, e = job.result()
            res[k][y] = e
    for k, v in res.items():
        al = np.concatenate(list(v.values()))
        print(f"{k:34s} 전체 {np.median(al)*100:6.2f}%  평균 {al.mean()*100:6.2f}% ", " ".join(f"{y}:{np.median(v[y])*100:5.1f}" for y in years), flush=True)
    return res

BASELINES = {k: (k, {}) for k in ("B0", "B1", "B2")}

if __name__ == "__main__":
    if sys.argv[1] == "smoke":
        run([2017, 2018], {"B1": BASELINES["B1"], "net 확인": ("net", dict(h=16, ep=1, md=0, seeds=1))})
    elif sys.argv[1] == "dev":
        base = dict(h=64, wd=.1, drop=.1, ep=6, md=0, seeds=2)
        run(range(2017, 2022), {**BASELINES,
            "net 절대 물량": ("net", {**base, "relative": False}),
            "net 물량 변화": ("net", base),
            "net 절대 물량 + 가격 차": ("net", {**base, "relative": False, "premium": True}),
            "net 물량 변화 + 가격 차": ("net", {**base, "premium": True}),
            "net 물량 변화 + 가격 차 h32": ("net", {**base, "premium": True, "h": 32}),
            "net 물량 변화 + 가격 차 ep12": ("net", {**base, "premium": True, "ep": 12})})
    else:
        run(range(2022, 2027), {**BASELINES, "net": ("net", json.load(open("ml/config.json")))})
