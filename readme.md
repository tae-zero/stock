# 🚀 주린이를 위한 재무 대시보드 - MSA 아키텍처

## 📋 프로젝트 개요

기존의 단일 FastAPI 애플리케이션을 **마이크로서비스 아키텍처(MSA)**로 성공적으로 마이그레이션한 주식 투자 분석 플랫폼입니다. 모든 기존 기능을 100% 보존하면서 현대적인 클라우드 네이티브 아키텍처로 전환했습니다.

## 🏗️ 아키텍처

### MSA 구조
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   API Gateway   │    │   Services      │
│   (React + TS)  │◄──►│   (Port: 8000)  │◄──►│   (Port: 8001-5)│
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                       │
                                ▼                       ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │   MongoDB       │    │   External APIs │
                       │   (Port: 27017) │    │   (yfinance,    │
                       └─────────────────┘    │    pykrx, etc.) │
                                              └─────────────────┘
```

### 서비스 구성
- **API Gateway** (Port: 8000): 모든 요청의 진입점, 서비스 라우팅
- **Company Service** (Port: 8001): 기업 정보 및 매출 데이터
- **News Service** (Port: 8002): 뉴스 크롤링 및 검색
- **Market Service** (Port: 8003): 주가 데이터 및 시장 정보
- **Analysis Service** (Port: 8004): 투자자 분석 및 순위
- **Financial Service** (Port: 8005): 재무 리포트 및 보물찾기

## ✨ 주요 기능

### 📊 기업 분석
- 기업 상세 정보 및 개요
- 재무 지표 분석 (PER, PBR, ROE)
- 매출 데이터 분석
- 산업별 비교 분석

### 📈 시장 데이터
- KOSPI 지수 실시간 데이터
- 개별 종목 주가 정보
- 거래량 TOP5 및 시가총액 TOP10
- 투자자별 매수매도 현황

### 🔍 뉴스 및 정보
- 코스피 관련 핫뉴스
- 실적 발표 뉴스
- 키워드별 뉴스 검색
- 자동 뉴스 크롤링

### 💎 보물찾기
- 재무 지표 기반 기업 필터링
- PBR, PER, ROE 범위 설정
- 산업별 분류 및 정렬

## 🛠️ 기술 스택

### Backend
- **FastAPI** + **Pydantic v2**: 현대적인 Python 웹 프레임워크
- **Motor**: 비동기 MongoDB 드라이버
- **httpx**: 비동기 HTTP 클라이언트
- **yfinance**: Yahoo Finance 데이터
- **pykrx**: 한국 주식 시장 데이터

### Frontend
- **React 18** + **TypeScript**: 타입 안전한 UI 개발
- **Vite**: 빠른 개발 서버 및 빌드 도구
- **Chart.js**: 데이터 시각화
- **Axios**: HTTP 클라이언트
- **React Router**: SPA 라우팅

### Infrastructure
- **Docker** + **Docker Compose**: 컨테이너화 및 오케스트레이션
- **MongoDB**: NoSQL 데이터베이스
- **GitHub Actions**: CI/CD 자동화
- **Railway**: 백엔드 배포
- **Vercel**: 프론트엔드 배포

## 🚀 빠른 시작

### 1. 저장소 클론
```bash
git clone <repository-url>
cd project1
```

### 2. Docker 환경 실행
```bash
# 모든 서비스 시작
docker-compose up -d

# 로그 확인
docker-compose logs -f
```

### 3. 서비스 상태 확인
```bash
# API Gateway 상태
curl http://localhost:8000/health

# 모든 서비스 상태
curl http://localhost:8000/services/health
```

### 4. 프론트엔드 접속
브라우저에서 `http://localhost:5173` 접속

## 🔧 개발 환경

### 백엔드 개발
```bash
# 개별 서비스 실행
cd services/company-service
pip install -r requirements.txt
python main.py

# 또는 Docker로 실행
docker-compose up company-service
```

### 프론트엔드 개발
```bash
cd FRONTEND
npm install
npm run dev
```

### 통합 테스트
```bash
# 전체 시스템 테스트
python tests/integration_test.py

# 성능 테스트
k6 run tests/performance/k6-load-test.js
```

## 📁 프로젝트 구조

```
project1/
├── api-gateway/           # API Gateway 서비스
├── services/              # 마이크로서비스들
│   ├── company-service/   # 기업 정보 서비스
│   ├── news-service/      # 뉴스 서비스
│   ├── market-service/    # 시장 데이터 서비스
│   ├── analysis-service/  # 분석 서비스
│   └── financial-service/ # 재무 서비스
├── FRONTEND/              # React + TypeScript 프론트엔드
├── tests/                 # 테스트 스크립트
│   ├── integration_test.py
│   └── performance/
├── docker-compose.yml     # Docker 오케스트레이션
├── .github/workflows/     # CI/CD 파이프라인
└── docs/                  # 문서
    └── migration-checklist.md
```

## 🧪 테스트

### 단위 테스트
```bash
# 각 서비스별 테스트
cd services/company-service
python -m pytest tests/
```

### 통합 테스트
```bash
# 전체 시스템 통합 테스트
python tests/integration_test.py
```

### 성능 테스트
```bash
# k6 부하 테스트
k6 run tests/performance/k6-load-test.js
```

## 📊 모니터링

### 서비스 상태
- API Gateway: `http://localhost:8000/health`
- 서비스별 상태: `http://localhost:8000/services/health`
- 메트릭스: `http://localhost:8000/metrics`

### 로그 확인
```bash
# 특정 서비스 로그
docker-compose logs -f company-service

# 모든 서비스 로그
docker-compose logs -f
```

## 🚀 배포

### 자동 배포 (CI/CD)
- **main 브랜치**에 푸시 시 자동 배포
- GitHub Actions를 통한 자동화된 테스트 및 배포
- Railway (백엔드) + Vercel (프론트엔드) 자동 배포

### 수동 배포
```bash
# Docker 이미지 빌드
docker-compose build

# 프로덕션 환경 실행
docker-compose -f docker-compose.prod.yml up -d
```

## 🔒 보안

- 환경변수를 통한 민감 정보 관리
- CORS 설정으로 안전한 API 접근
- Trivy를 통한 보안 취약점 스캔
- GitHub Security Code Scanning 연동

## 📈 성능 최적화

- MongoDB 캐싱으로 응답 시간 단축
- 비동기 처리로 동시 요청 처리량 향상
- Docker 컨테이너로 리소스 효율성 증대
- k6를 통한 지속적인 성능 모니터링

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 `LICENSE` 파일을 참조하세요.

## 🆘 문제 해결

### 일반적인 문제들

**서비스가 시작되지 않는 경우:**
```bash
# 포트 충돌 확인
netstat -tulpn | grep :8000

# Docker 컨테이너 상태 확인
docker-compose ps
```

**데이터베이스 연결 오류:**
```bash
# MongoDB 상태 확인
docker-compose logs mongodb

# 서비스 재시작
docker-compose restart
```

**프론트엔드 빌드 오류:**
```bash
cd FRONTEND
rm -rf node_modules package-lock.json
npm install
npm run build
```

## 📞 지원

- **이슈 리포트**: GitHub Issues 사용
- **문서**: `docs/` 디렉토리 참조
- **마이그레이션 가이드**: `docs/migration-checklist.md`

---

**🎉 MSA 마이그레이션 완료!** 모든 기존 기능이 보존된 현대적인 마이크로서비스 아키텍처로 전환되었습니다.
