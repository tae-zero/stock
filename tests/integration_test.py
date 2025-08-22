#!/usr/bin/env python3
"""
MSA 통합 테스트 스크립트
모든 마이크로서비스와 API Gateway의 동작을 확인합니다.
"""

import requests
import time
import json
from typing import Dict, Any
import sys

# 테스트 설정
BASE_URL = "http://localhost:8000"
SERVICES = {
    "company": "http://localhost:8001",
    "news": "http://localhost:8002", 
    "market": "http://localhost:8003",
    "analysis": "http://localhost:8004",
    "financial": "http://localhost:8005"
}

def test_api_gateway_health():
    """API Gateway 상태 확인"""
    print("🔍 API Gateway 상태 확인...")
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=5)
        if response.status_code == 200:
            print("✅ API Gateway 정상 동작")
            return True
        else:
            print(f"❌ API Gateway 오류: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ API Gateway 연결 실패: {e}")
        return False

def test_services_health():
    """모든 마이크로서비스 상태 확인"""
    print("🔍 마이크로서비스 상태 확인...")
    try:
        response = requests.get(f"{BASE_URL}/services/health", timeout=10)
        if response.status_code == 200:
            data = response.json()
            services = data.get("services", {})
            
            all_healthy = True
            for service_name, status in services.items():
                if status.get("status") == "healthy":
                    print(f"✅ {service_name} 서비스 정상")
                else:
                    print(f"❌ {service_name} 서비스 오류: {status}")
                    all_healthy = False
            
            return all_healthy
        else:
            print(f"❌ 서비스 상태 확인 실패: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ 서비스 상태 확인 실패: {e}")
        return False

def test_company_service():
    """Company Service 테스트"""
    print("🔍 Company Service 테스트...")
    try:
        # 기업명 목록 조회
        response = requests.get(f"{BASE_URL}/companies/names", timeout=10)
        if response.status_code == 200:
            print("✅ 기업명 목록 조회 성공")
        else:
            print(f"❌ 기업명 목록 조회 실패: {response.status_code}")
            return False
        
        # 기업 상세 정보 조회 (삼성전자)
        response = requests.get(f"{BASE_URL}/company/삼성전자", timeout=10)
        if response.status_code == 200:
            print("✅ 기업 상세 정보 조회 성공")
        else:
            print(f"❌ 기업 상세 정보 조회 실패: {response.status_code}")
            return False
        
        return True
    except Exception as e:
        print(f"❌ Company Service 테스트 실패: {e}")
        return False

def test_news_service():
    """News Service 테스트"""
    print("🔍 News Service 테스트...")
    try:
        # 핫뉴스 조회
        response = requests.get(f"{BASE_URL}/hot/", timeout=10)
        if response.status_code == 200:
            print("✅ 핫뉴스 조회 성공")
        else:
            print(f"❌ 핫뉴스 조회 실패: {response.status_code}")
            return False
        
        # 실적 발표 뉴스 조회
        response = requests.get(f"{BASE_URL}/main_news/", timeout=10)
        if response.status_code == 200:
            print("✅ 실적 발표 뉴스 조회 성공")
        else:
            print(f"❌ 실적 발표 뉴스 조회 실패: {response.status_code}")
            return False
        
        return True
    except Exception as e:
        print(f"❌ News Service 테스트 실패: {e}")
        return False

def test_market_service():
    """Market Service 테스트"""
    print("🔍 Market Service 테스트...")
    try:
        # KOSPI 지수 조회
        response = requests.get(f"{BASE_URL}/kospi/", timeout=10)
        if response.status_code == 200:
            print("✅ KOSPI 지수 조회 성공")
        else:
            print(f"❌ KOSPI 지수 조회 실패: {response.status_code}")
            return False
        
        # 시가총액 TOP10 조회
        response = requests.get(f"{BASE_URL}/marketcap/", timeout=10)
        if response.status_code == 200:
            print("✅ 시가총액 TOP10 조회 성공")
        else:
            print(f"❌ 시가총액 TOP10 조회 실패: {response.status_code}")
            return False
        
        return True
    except Exception as e:
        print(f"❌ Market Service 테스트 실패: {e}")
        return False

def test_analysis_service():
    """Analysis Service 테스트"""
    print("🔍 Analysis Service 테스트...")
    try:
        # 투자자 가치 데이터 조회
        response = requests.get(f"{BASE_URL}/investor/value/", timeout=10)
        if response.status_code == 200:
            print("✅ 투자자 가치 데이터 조회 성공")
        else:
            print(f"❌ 투자자 가치 데이터 조회 실패: {response.status_code}")
            return False
        
        # 순위 데이터 조회
        response = requests.get(f"{BASE_URL}/rankings/?category=매출액", timeout=10)
        if response.status_code == 200:
            print("✅ 순위 데이터 조회 성공")
        else:
            print(f"❌ 순위 데이터 조회 실패: {response.status_code}")
            return False
        
        return True
    except Exception as e:
        print(f"❌ Analysis Service 테스트 실패: {e}")
        return False

def test_financial_service():
    """Financial Service 테스트"""
    print("🔍 Financial Service 테스트...")
    try:
        # 보물찾기 데이터 조회
        response = requests.get(f"{BASE_URL}/api/treasure", timeout=10)
        if response.status_code == 200:
            print("✅ 보물찾기 데이터 조회 성공")
        else:
            print(f"❌ 보물찾기 데이터 조회 실패: {response.status_code}")
            return False
        
        # 산업 목록 조회
        response = requests.get(f"{BASE_URL}/treasure/industries", timeout=10)
        if response.status_code == 200:
            print("✅ 산업 목록 조회 성공")
        else:
            print(f"❌ 산업 목록 조회 실패: {response.status_code}")
            return False
        
        return True
    except Exception as e:
        print(f"❌ Financial Service 테스트 실패: {e}")
        return False

def test_frontend_connection():
    """프론트엔드 연결 테스트"""
    print("🔍 프론트엔드 연결 테스트...")
    try:
        response = requests.get("http://localhost:5173", timeout=10)
        if response.status_code == 200:
            print("✅ 프론트엔드 연결 성공")
            return True
        else:
            print(f"❌ 프론트엔드 연결 실패: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ 프론트엔드 연결 실패: {e}")
        return False

def run_all_tests():
    """모든 테스트 실행"""
    print("🚀 MSA 통합 테스트 시작")
    print("=" * 50)
    
    test_results = []
    
    # 1. API Gateway 테스트
    test_results.append(("API Gateway", test_api_gateway_health()))
    
    # 2. 서비스 상태 확인
    test_results.append(("서비스 상태", test_services_health()))
    
    # 3. 각 서비스별 기능 테스트
    test_results.append(("Company Service", test_company_service()))
    test_results.append(("News Service", test_news_service()))
    test_results.append(("Market Service", test_market_service()))
    test_results.append(("Analysis Service", test_analysis_service()))
    test_results.append(("Financial Service", test_financial_service()))
    
    # 4. 프론트엔드 연결 테스트
    test_results.append(("Frontend", test_frontend_connection()))
    
    # 결과 요약
    print("\n" + "=" * 50)
    print("📊 테스트 결과 요약")
    print("=" * 50)
    
    passed = 0
    total = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name}: {status}")
        if result:
            passed += 1
    
    print(f"\n총 {total}개 테스트 중 {passed}개 통과, {total - passed}개 실패")
    
    if passed == total:
        print("🎉 모든 테스트 통과! 시스템이 정상적으로 동작합니다.")
        return True
    else:
        print("⚠️  일부 테스트가 실패했습니다. 시스템 상태를 확인해주세요.")
        return False

if __name__ == "__main__":
    try:
        success = run_all_tests()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n⚠️  테스트가 중단되었습니다.")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ 테스트 실행 중 오류 발생: {e}")
        sys.exit(1)
