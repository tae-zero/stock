# 주린이 놀이터 Frontend

주린이를 위한 친절한 주식투자 대시보드의 프론트엔드 애플리케이션입니다.

## 🚀 기술 스택

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: CSS Modules
- **Charts**: Chart.js + React-Chartjs-2
- **HTTP Client**: Axios
- **Package Manager**: pnpm

## 🐳 도커 환경 설정

### 필수 요구사항
- Docker 20.10+
- Docker Compose 2.0+
- Node.js 20+

### 빠른 시작

1. **프론트엔드만 테스트**
```bash
# 도커 이미지 빌드 및 테스트
chmod +x ../docker-test.sh
../docker-test.sh
```

2. **전체 서비스 실행**
```bash
# 프로젝트 루트에서
docker-compose up --build
```

3. **개별 서비스 실행**
```bash
# 프론트엔드만 실행
cd FRONTEND
docker build -t frontend .
docker run -p 3000:3000 frontend
```

### 도커 환경 변수

| 변수명 | 기본값 | 설명 |
|--------|--------|------|
| `NODE_ENV` | `production` | 실행 환경 |
| `PORT` | `3000` | 서버 포트 |
| `NEXT_TELEMETRY_DISABLED` | `1` | Next.js 텔레메트리 비활성화 |
| `API_BASE_URL` | `http://api-gateway:9000` | API 서버 URL |

## 🚂 레일웨이 배포

### 배포 준비
1. `railway.json` 파일이 자동으로 포함됩니다
2. Dockerfile을 사용한 빌드가 자동으로 설정됩니다
3. 헬스체크 엔드포인트: `/api/health`

### 환경 변수 설정
레일웨이 대시보드에서 다음 환경 변수를 설정하세요:
- `NODE_ENV`: `production`
- `NEXT_TELEMETRY_DISABLED`: `1`
- `PORT`: `3000`

## 📁 프로젝트 구조

```
FRONTEND/
├── src/
│   ├── components/          # 재사용 가능한 컴포넌트
│   ├── pages/              # Next.js 페이지
│   ├── types/              # TypeScript 타입 정의
│   └── utils/              # 유틸리티 함수
├── public/                 # 정적 파일
├── Dockerfile              # 도커 빌드 설정
├── nginx.conf             # nginx 설정
├── railway.json           # 레일웨이 배포 설정
└── package.json           # 의존성 및 스크립트
```

## 🔧 개발 명령어

```bash
# 의존성 설치
pnpm install

# 개발 서버 실행
pnpm dev

# 프로덕션 빌드
pnpm build

# 프로덕션 서버 실행
pnpm start

# 타입 체크
pnpm type-check

# 린트 검사
pnpm lint

# 도커 관련
pnpm docker:build          # 도커 이미지 빌드
pnpm docker:run            # 도커 컨테이너 실행
pnpm docker:compose        # docker-compose 실행
pnpm health:check          # 헬스체크
```

## 🌐 API 통신

### 환경별 API URL
- **개발 환경**: `http://localhost:9000`
- **도커 환경**: `http://api-gateway:9000`
- **프로덕션**: 환경 변수로 설정

### API 프록시
Next.js의 `rewrites` 기능을 사용하여 `/api/*` 경로를 자동으로 API Gateway로 프록시합니다.

## 🔍 헬스체크

애플리케이션 상태를 확인할 수 있는 엔드포인트:
- **경로**: `/api/health`
- **응답**: JSON 형태의 상태 정보
- **용도**: 도커 헬스체크, 로드밸런서 헬스체크

## 🛠️ 빌드 최적화

- **멀티 스테이지 빌드**: 빌드와 런타임 환경 분리
- **standalone 출력**: Next.js 최적화된 출력 사용
- **이미지 최적화**: 도커 환경에 맞게 조정
- **보안 헤더**: 기본 보안 헤더 자동 설정

## 📊 성능 모니터링

- **헬스체크**: 30초마다 자동 실행
- **로그**: 구조화된 로그 출력
- **메트릭**: 기본 성능 메트릭 수집

## 🔒 보안 설정

- **CORS**: 적절한 CORS 정책 설정
- **보안 헤더**: XSS, CSRF 등 기본 보안 헤더
- **환경 변수**: 민감한 정보는 환경 변수로 관리

## 🚨 문제 해결

### 일반적인 문제들

1. **포트 충돌**
   ```bash
   # 사용 중인 포트 확인
   lsof -i :3000
   # 컨테이너 재시작
   docker-compose restart frontend
   ```

2. **빌드 실패**
   ```bash
   # 캐시 정리
   docker system prune -a
   # 의존성 재설치
   pnpm clean
   ```

3. **API 연결 실패**
   ```bash
   # API Gateway 상태 확인
   curl http://localhost:9000/health
   # 네트워크 확인
   docker network ls
   ```

## 📞 지원

문제가 발생하면 다음을 확인하세요:
1. 도커 로그: `docker logs frontend`
2. 헬스체크: `curl http://localhost:3000/api/health`
3. 환경 변수: `docker exec frontend env`

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.
