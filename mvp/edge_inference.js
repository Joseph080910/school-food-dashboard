/**
   * AI-EcoTable: Edge-AI 온디바이스 예측 엔진 (mvp/edge_inference.js)
   * 
   * [설계 목적]
   * 로컬 파이썬 API 서버가 꺼져 있거나 연결되지 않는 환경에서도, 
   * 브라우저 내에서 자율적 머신러닝 모사 연산을 즉시 수행하여 
   * "서버리스 에지 AI 컴퓨팅(Edge-AI Standalone Mode)"으로의 자동 Fallback 및 무중단 서빙을 구현합니다.
   */

const EdgeAIEngine = {
    // 1. 카테고리별 기준 잔반 비율 (식수 인원 섭취 비율)
    BASE_WASTE_RATIOS: {
        "RICE": 0.25,      // 곡류(밥)
        "MEAT": 0.15,      // 육류/생선류
        "VEG": 0.55,       // 채소류
        "SOUP": 0.40,      // 국/찌개류
        "OTHER": 0.10      // 디저트 및 기타
    },

    // 2. 카테고리별 LCI 탄소 배출 계수
    CARBON_FACTORS: {
        "RICE": 1.21,
        "MEAT": 15.52,
        "VEG": 0.48,
        "SOUP": 0.85,
        "OTHER": 0.45
    },

    // 3. 1인당 기본 급식 섭취 중량 (kg)
    PORTION_KG: 0.08,

    /**
     * 동적 잔반 예측 연산 (Inference Loop)
     * @param {string} dayOfWeek - 요일 ("Monday", "Tuesday", etc.)
     * @param {number} temp - 기온 (Celsius)
     * @param {number} students - 식수인원 (명)
     * @param {string} cat - 메뉴 카테고리 ("RICE", "MEAT", "VEG", "SOUP", "OTHER")
     * @param {number} pref - 학생 선호도 점수 (1 ~ 100)
     */
    predict: function(dayOfWeek, temp, students, cat, pref) {
        // 1. 카테고리별 기본 잔반율 매핑
        const baseRatio = this.BASE_WASTE_RATIOS[cat.toUpperCase()] || 0.25;

        // 2. 선호도에 따른 저감 영향도 (선호도 100에 가까울수록 잔반 급감)
        const prefEffect = 1.6 - (pref / 100.0) * 1.2; // 0.4 ~ 1.6 배율

        // 3. 기온에 따른 보정 (너무 덥거나 추우면 잔반 소폭 증가)
        let tempEffect = 1.0;
        if (temp > 28.0) {
            tempEffect += (temp - 28.0) * 0.015;
        } else if (temp < 2.0) {
            tempEffect += (2.0 - temp) * 0.012;
        }

        // 4. 요일별 보정 (금요일은 이탈성 잔반 증가, 수요일은 수다날 효과로 저감)
        let dayEffect = 1.0;
        if (dayOfWeek === "Friday") {
            dayEffect = 1.1;
        } else if (dayOfWeek === "Wednesday") {
            dayEffect = 0.95;
        }

        // 5. 최종 잔반 비율 계산 (물리적 제약 범위 2% ~ 85% 강제)
        const finalWasteRatio = Math.max(0.02, Math.min(0.85, baseRatio * prefEffect * tempEffect * dayEffect));

        // 6. 총 잔반량 예측 (식수인원 * 배식 Portion * 최종 잔반율)
        let predictedWaste = students * this.PORTION_KG * finalWasteRatio;

        // 7. 소량의 예측 편차 시뮬레이션 (동일 조건에서 약간의 동적 리얼리티를 주기 위함)
        // 시드(Seed) 성격의 무작위 미소 노이즈
        const pseudoNoise = (Math.sin(temp + pref + students) * 0.2); 
        predictedWaste = Math.max(0.1, Number((predictedWaste + pseudoNoise).toFixed(2)));

        // 8. 탄소 배출량 연산
        const cFactor = this.CARBON_FACTORS[cat.toUpperCase()] || 0.45;
        const carbonEmissions = Math.max(0.05, Number((predictedWaste * cFactor).toFixed(2)));

        // 9. 잔반 고위험 식단 판정
        let riskLevel = "Low";
        let recommendedFactor = 1.0;
        if (finalWasteRatio > 0.45) {
            riskLevel = "🚨 High (조리량 감소)";
            recommendedFactor = 0.85; // 15% 하향조정 권장
        } else if (finalWasteRatio > 0.25) {
            riskLevel = "⚠️ Medium (주의 조리)";
            recommendedFactor = 0.95; // 5% 하향조정 권장
        } else {
            riskLevel = "✅ Safe (정상 조리)";
            recommendedFactor = 1.0;
        }

        return {
            ActualWasteKg: predictedWaste,
            CarbonEmissionKg: carbonEmissions,
            RiskLevel: riskLevel,
            RecommendedPortionFactor: recommendedFactor,
            PredictionMode: "Edge-AI On-Device Engine (Standalone)",
            WasteRatio: Number((finalWasteRatio * 100).toFixed(1))
        };
    }
};
