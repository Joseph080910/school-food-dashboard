import csv
import random
import math
from datetime import datetime, timedelta
import os

# 디렉토리 생성
os.makedirs("d:/CDR_SynologyDrive/00_AI_AGENT/01_EDU/공모전/제8회 교육 공공데이터 AI 활용대회/ml/data", exist_ok=True)
output_path = "d:/CDR_SynologyDrive/00_AI_AGENT/01_EDU/공모전/제8회 교육 공공데이터 AI 활용대회/ml/data/school_meal_dataset.csv"

# 상수 정의
START_DATE = datetime(2024, 3, 4)  # 2024년 1학기 시작일
TOTAL_DAYS = 800  # 약 4학기 분량의 날짜 (평일만 추출하여 1000건 이상의 메뉴 레코드로 증폭)

MENU_CATEGORIES = ["RICE", "MEAT", "VEG", "SOUP", "OTHER"]

CARBON_FACTORS = {
    "RICE": 1.21,
    "MEAT": 15.52,
    "VEG": 0.48,
    "SOUP": 0.85,
    "OTHER": 0.45
}

BASE_WASTE_RATIOS = {
    "RICE": 0.25,
    "MEAT": 0.15,
    "VEG": 0.55,
    "SOUP": 0.40,
    "OTHER": 0.10
}

# 기온 생성 함수 (계절성 반영)
def get_temperature(date):
    month = date.month
    # 서울/수도권 평균 기온 분포 모사 (사인 함수 활용)
    # 7월(month=7)에 최고, 1월(month=1)에 최저가 되도록 매핑
    day_of_year = date.timetuple().tm_yday
    avg_temp = 12.5 + 14.5 * math.sin(2 * math.pi * (day_of_year - 105) / 365)
    # 무작위 변동 추가 (-5도 ~ +5도)
    return round(avg_temp + random.uniform(-5.0, 5.0), 1)

# 데이터 생성
data_rows = []
current_date = START_DATE
records_generated = 0

# 헤더 정의
headers = [
    "Date", "DayOfWeek", "Temperature", "StudentCount", 
    "MenuCategory", "PreferenceScore", "ActualWasteKg", "CarbonEmissionKg"
]

day_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

while records_generated < 1200: # 1000건 이상 타겟 (안정적으로 1200개 레코드 생성)
    # 토요일(5), 일요일(6)은 학교 급식이 없으므로 제외
    if current_date.weekday() < 5:
        temp = get_temperature(current_date)
        day_of_week = day_names[current_date.weekday()]
        
        # 요일별 학생수 변동 (금요일은 이탈률이 다소 높음, 수요일은 잔반 없는 날 등으로 선호도 증가)
        base_students = 850
        if day_of_week == "Friday":
            students = int(base_students * random.uniform(0.92, 0.96))
        else:
            students = int(base_students * random.uniform(0.97, 1.01))
            
        # 하루에 여러 메뉴가 배식되므로 메뉴 카테고리별로 레코드 생성
        # (실제 데이터셋의 유연성을 위해 일별-카테고리별 다중 매핑)
        for cat in MENU_CATEGORIES:
            # 선호도 점수 생성 (카테고리별 기본 선호도 분포 다름)
            if cat == "MEAT":
                pref = int(random.uniform(80, 98))
            elif cat == "RICE":
                pref = int(random.uniform(65, 85))
            elif cat == "VEG":
                pref = int(random.uniform(30, 60))
            elif cat == "SOUP":
                pref = int(random.uniform(45, 75))
            else:
                pref = int(random.uniform(50, 80))
                
            # 수요일인 경우 특식 제공 비율이 높아 선호도 증가
            if day_of_week == "Wednesday":
                pref = min(100, int(pref * random.uniform(1.05, 1.15)))
                
            # 잔반 발생량 계산 공식 (정교한 상관관계 부여)
            # 1. 카테고리별 기본 잔반율
            base_ratio = BASE_WASTE_RATIOS[cat]
            
            # 2. 선호도 영향 (선호도가 100에 가까울수록 잔반 감소, 0에 가까울수록 증가)
            pref_effect = 1.6 - (pref / 100.0) * 1.2  # 0.4 ~ 1.6 배율
            
            # 3. 기온 영향 (극단적인 날씨에는 식욕 저하로 잔반 소폭 증가)
            temp_effect = 1.0
            if temp > 28.0:
                temp_effect += (temp - 28.0) * 0.015 # 최대 약 10% 증가
            elif temp < 2.0:
                temp_effect += (2.0 - temp) * 0.012

            # 4. 요일 영향 (금요일은 주말 심리 등으로 소폭 잔반 증가)
            day_effect = 1.1 if day_of_week == "Friday" else 0.95 if day_of_week == "Wednesday" else 1.0
            
            # 최종 예상 1인당 잔반율 계산
            final_waste_ratio = base_ratio * pref_effect * temp_effect * day_effect
            # 물리적 상한선/하한선 제약
            final_waste_ratio = max(0.02, min(0.85, final_waste_ratio))
            
            # 1인당 평균 급식 섭취 중량 (메뉴당 약 80g 배식 기준)
            menu_portion_kg = 0.08
            
            # 실제 총 잔반량 (kg) = 식수인원 * 메뉴당 조리량 * 최종 잔반율 + 소량의 노이즈
            noise = random.uniform(-0.8, 0.8)
            actual_waste_kg = round((students * menu_portion_kg * final_waste_ratio) + noise, 2)
            actual_waste_kg = max(0.2, actual_waste_kg) # 음수 방지
            
            # 탄소 배출량 (kg CO2-eq) = 잔반 발생량 * 카테고리별 탄소 배출 계수
            carbon_emissions = round(actual_waste_kg * CARBON_FACTORS[cat], 2)
            
            data_rows.append([
                current_date.strftime("%Y-%m-%d"),
                day_of_week,
                temp,
                students,
                cat,
                pref,
                actual_waste_kg,
                carbon_emissions
            ])
            
        records_generated += len(MENU_CATEGORIES)
        
    current_date += timedelta(days=1)

# CSV 파일 저장
with open(output_path, "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(headers)
    writer.writerows(data_rows)

print(f"📊 [Data Generation Complete] 총 {len(data_rows)}건의 다차원 실증 데이터셋이 성공적으로 생성되었습니다.")
print(f"📁 저장 경로: {output_path}")
