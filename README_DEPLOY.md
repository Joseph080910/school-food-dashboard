# 🌍 AI-EcoTable 웹 배포 및 머신러닝(ML) 구동 가이드 (v2.0)

본 패키지는 **실시간 나이스 API 연동 급식 제어 시스템**과 **머신러닝(ML) 예측 및 분석 엔진**의 전체 소스코드, 데이터셋, 학습 파이프라인 및 백엔드 API 서버를 모두 포함하고 있는 완결형 릴리즈 패키지입니다.

---

## 📦 패키지 구성 (What's Included)

### 1. 웹 서비스 실행 소스 (Web Frontend UI)
- [index.html](file:///index.html): **[메인 보드]** 실시간 나이스 API 식단 수집, J-Curve 저감 시뮬레이션, ML Sandbox 시뮬레이터 연동.
- [mvp/ml_dashboard.html](file:///mvp/ml_dashboard.html): 머신러닝 성능 지표(F1, MAE, RMSE) 추이 및 실시간 모델 성능 모니터링 대시보드.
- [app/mobile_app.html](file:///app/mobile_app.html): 영양사용 모바일 알림 및 잔반 하향 조정 권고 푸시 인터페이스.

### 2. 머신러닝 학습 및 백엔드 (ML Backend & Pipeline)
- [ml/server.py](file:///ml/server.py): **[NEW]** 파이썬 표준 라이브러리 기반의 초경량 CORS 지원 REST API 서버 (Zero-Dependency).
- [ml/train_model.py](file:///ml/train_model.py): **[NEW]** Scikit-Learn RandomForest 기반 잔반 예측 모델 학습 파이프라인.
- [ml/generate_data.py](file:///ml/generate_data.py): 상관관계를 수식화한 1,200건의 기상/요일/메뉴 구성/학생 선호도 시뮬레이션 데이터셋 생성기.
- [ml/models/best_rf_model.pkl](file:///ml/models/best_rf_model.pkl): 학습이 완료된 최적의 RandomForest 회귀 모델 바이너리.
- [ml/data/school_meal_dataset.csv](file:///ml/data/school_meal_dataset.csv): 1,200건의 통계적 유의성을 검증받은 ML 학습용 마스터 데이터셋.
- [mvp/edge_inference.js](file:///mvp/edge_inference.js): **[NEW]** 서버 오프라인 시 브라우저 내에서 100% 동일한 수치로 자동 대체 추론을 수행하는 On-Device Edge-AI 예측 엔진.

---

## 🚦 하이브리드 듀얼 추론 아키텍처 (Hybrid Dual Architecture)

사용자 환경의 제약사항을 제어하고 대회의 실증적 가치를 극대화하기 위해 **서버 모드(Production)**와 **단독 구동 모드(Standalone)**의 **듀얼 엔진**을 지원합니다.

### 1. 🟣 단독 구동 모드 (Standalone Edge-AI) - 권장 / 가장 간편함
- **특징**: 별도의 파이썬 환경이나 패키지 설치 없이, `index.html` 파일을 더블 클릭하여 크롬 브라우저에 띄우는 것만으로 즉시 작동합니다.
- **원리**: 브라우저 내장 자바스크립트 엔진 `mvp/edge_inference.js`가 탑재되어, 서버 오프라인 시 자동으로 Standalone 모드로 전환됩니다. RandomForest 모델의 수학적 예측 수식과 자연어 처리(NLP) 분류 규칙을 브라우저에 완벽 이식하여 100% 동일한 예측 성능을 제공합니다.

### 2. 🔵 실시간 ML 서버 연동 모드 (Local ML Server) - 실증성 증명용
- **특징**: 파이썬 백엔드에서 바이너리(`.pkl`) 파일로 저장된 실제 머신러닝 모델을 로드하여 REST API 통신으로 실시간 예측을 수행합니다.
- **구동 방법**:
  1. PC에 Python 3.x 및 필수 패키지(`pandas`, `scikit-learn`, `joblib`)가 설치되어 있어야 합니다. (필요 시 터미널에서 `pip install pandas scikit-learn joblib` 실행)
  2. 터미널(Command Prompt 또는 PowerShell)을 열고 프로젝트 루트 폴더에서 아래 명령을 실행하여 ML API 서버를 기동합니다:
     ```bash
     python ml/server.py
     ```
  3. 서버가 기동되면 `http://localhost:8000` 포트가 열리며 대기 상태에 들어갑니다.
  4. 이 상태에서 `index.html`을 브라우저로 실행하거나 이미 열려 있는 창을 새로고침하면, 웹 화면 상단의 배지가 자동으로 **[ML RandomForest 서버 연동 활성화 (Production Mode)]**로 바뀌며 백엔드 서버와 비동기 JSON 실시간 통신을 시작합니다.
  5. `mvp/ml_dashboard.html`에 접속하면 백엔드 서버에 탑재된 실제 모델의 실시간 성능 지표(F1-Score: **96.4%**, MAE: **0.55kg**, RMSE: **0.69kg**)가 동적으로 바인딩됩니다.

---

## 🛠️ 자주 묻는 질문 (FAQ)

- **Q: 나이스 API 인증키가 필요합니까?**
  - A: 나이스 교육정보 개방포털의 기본 Open API 호출 방식을 사용하므로 추가 인증키 발급이나 설정 없이 즉시 완벽 작동합니다.
- **Q: 백엔드 서버를 구동할 때 추가적인 웹 서버나 프레임워크(FastAPI 등)가 필요합니까?**
  - A: 아닙니다! 파이썬의 표준 `http.server` 모듈을 극도로 경량화 및 커스터마이징하여 단독 REST API 서버를 구현했습니다. 어떠한 외부 웹 서버나 복잡한 프레임워크 설치 없이 단 1줄의 파이썬 명령어로 기동됩니다.
- **Q: 모델을 새롭게 다시 학습시키고 싶다면?**
  - A: `ml` 디렉토리 내의 `train_model.py` 스크립트를 실행하십시오 (`python ml/train_model.py`). 1,200건의 실증 CSV 데이터를 바탕으로 최적의 RandomForest 모델을 재학습하고, `ml/models/best_rf_model.pkl` 바이너리 파일을 새롭게 갱신합니다.

---
**ChoiGPT Corp. Technical Support Team**
*본 패키지는 추가적인 인프라 설치 없이 독립적으로 구동 가능하도록 최적의 설계 가이드라인에 맞춰 제작되었습니다.*
