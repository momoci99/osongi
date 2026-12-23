# 통상 가격 모델 학습

차트 해석 화면(`/data-analysis/interpret`)이 쓰는 작은 신경망을 만든다.
설계와 판정 기록: [`docs/planning/chart-interpretation-model-2026-12.md`](../docs/planning/chart-interpretation-model-2026-12.md)

```bash
python3.11 -m venv ml/.venv && ml/.venv/bin/pip install -r ml/requirements.txt
ml/.venv/bin/python ml/evaluate.py smoke   # 실행 확인 (약 5초)
ml/.venv/bin/python ml/evaluate.py dev     # 2017~2021 설정 비교 (약 20초)
ml/.venv/bin/python ml/evaluate.py dev2    # 2차 모델 비교 (약 25초)
ml/.venv/bin/python ml/export.py           # 모델 파일 다시 만들기 (약 20초)
```

- 저장소 루트에서 실행한다.
- `evaluate.py judge`(2022~2026)는 2026-12-23에 한 번 썼다. 이 결과를 보고 설정을 고치면 판정의 뜻이 없어진다.
- `features.py`를 고치면 `src/utils/interpretation`의 `conditions.ts`, `encodeConditions.ts`도 같이 고친다. `modelParity.test.ts`가 두 쪽의 값이 같은지 확인한다.
- `export.py`는 `public/models/usual-price`와 일치 시험 자료를 새로 쓴다. 다시 커밋할 때마다 약 0.6MB가 git 기록에 쌓인다.
- `review/`는 보조 세션이 따로 만든 기준선 재현 코드다.
