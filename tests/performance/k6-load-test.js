import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// 커스텀 메트릭
const errorRate = new Rate('errors');

// 테스트 설정
export const options = {
  stages: [
    { duration: '2m', target: 10 },  // 2분간 10명으로 증가
    { duration: '5m', target: 10 },  // 5분간 10명 유지
    { duration: '2m', target: 20 },  // 2분간 20명으로 증가
    { duration: '5m', target: 20 },  // 5분간 20명 유지
    { duration: '2m', target: 0 },   // 2분간 0명으로 감소
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95% 요청이 2초 이내
    http_req_failed: ['rate<0.1'],     // 에러율 10% 미만
    errors: ['rate<0.1'],              // 커스텀 에러율 10% 미만
  },
};

// 기본 URL
const BASE_URL = __ENV.API_URL || 'http://localhost:8000';

// 테스트 시나리오
export default function () {
  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  // 1. API Gateway 상태 확인
  const healthCheck = http.get(`${BASE_URL}/health`, params);
  check(healthCheck, {
    'health check status is 200': (r) => r.status === 200,
    'health check response time < 500ms': (r) => r.timings.duration < 500,
  });

  // 2. Company Service 테스트
  const companyNames = http.get(`${BASE_URL}/companies/names`, params);
  check(companyNames, {
    'company names status is 200': (r) => r.status === 200,
    'company names response time < 1000ms': (r) => r.timings.duration < 1000,
  });

  if (companyNames.status === 200) {
    const companies = companyNames.json('companies');
    if (companies && companies.length > 0) {
      // 첫 번째 기업 상세 정보 조회
      const companyDetail = http.get(`${BASE_URL}/company/${companies[0]}`, params);
      check(companyDetail, {
        'company detail status is 200': (r) => r.status === 200,
        'company detail response time < 1500ms': (r) => r.timings.duration < 1500,
      });
    }
  }

  // 3. News Service 테스트
  const hotNews = http.get(`${BASE_URL}/hot/`, params);
  check(hotNews, {
    'hot news status is 200': (r) => r.status === 200,
    'hot news response time < 1000ms': (r) => r.timings.duration < 1000,
  });

  // 4. Market Service 테스트
  const kospiData = http.get(`${BASE_URL}/kospi/`, params);
  check(kospiData, {
    'kospi data status is 200': (r) => r.status === 200,
    'kospi data response time < 1000ms': (r) => r.timings.duration < 1000,
  });

  const marketCap = http.get(`${BASE_URL}/marketcap/`, params);
  check(marketCap, {
    'market cap status is 200': (r) => r.status === 200,
    'market cap response time < 1000ms': (r) => r.timings.duration < 1000,
  });

  // 5. Analysis Service 테스트
  const investorValue = http.get(`${BASE_URL}/investor/value/`, params);
  check(investorValue, {
    'investor value status is 200': (r) => r.status === 200,
    'investor value response time < 1000ms': (r) => r.timings.duration < 1000,
  });

  const rankings = http.get(`${BASE_URL}/rankings/?category=매출액`, params);
  check(rankings, {
    'rankings status is 200': (r) => r.status === 200,
    'rankings response time < 1000ms': (r) => r.timings.duration < 1000,
  });

  // 6. Financial Service 테스트
  const treasure = http.get(`${BASE_URL}/api/treasure`, params);
  check(treasure, {
    'treasure data status is 200': (r) => r.status === 200,
    'treasure data response time < 1000ms': (r) => r.timings.duration < 1000,
  });

  // 에러 체크
  const responses = [healthCheck, companyNames, hotNews, kospiData, marketCap, investorValue, rankings, treasure];
  responses.forEach(response => {
    if (response.status !== 200) {
      errorRate.add(1);
    }
  });

  // 요청 간 간격
  sleep(1);
}

// 테스트 시작/종료 시 실행
export function setup() {
  console.log('🚀 MSA 성능 테스트 시작');
  console.log(`📡 테스트 대상: ${BASE_URL}`);
}

export function teardown(data) {
  console.log('🏁 MSA 성능 테스트 완료');
}
