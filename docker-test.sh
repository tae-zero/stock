#!/bin/bash

# 도커 환경 테스트 스크립트
echo "🚀 도커 환경 테스트 시작..."

# 1. 도커 이미지 빌드
echo "📦 프론트엔드 도커 이미지 빌드 중..."
cd FRONTEND
docker build -t frontend-test .
if [ $? -eq 0 ]; then
    echo "✅ 프론트엔드 이미지 빌드 성공"
else
    echo "❌ 프론트엔드 이미지 빌드 실패"
    exit 1
fi
cd ..

# 2. 도커 컨테이너 실행
echo "🐳 프론트엔드 컨테이너 실행 중..."
docker run -d --name frontend-test -p 3001:3000 \
    -e NODE_ENV=production \
    -e NEXT_TELEMETRY_DISABLED=1 \
    -e PORT=3000 \
    frontend-test

# 3. 컨테이너 상태 확인
echo "🔍 컨테이너 상태 확인 중..."
sleep 10
docker ps | grep frontend-test

# 4. 헬스체크
echo "💚 헬스체크 수행 중..."
for i in {1..10}; do
    if curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
        echo "✅ 헬스체크 성공 (시도 $i)"
        break
    else
        echo "⏳ 헬스체크 대기 중... (시도 $i/10)"
        sleep 5
    fi
    
    if [ $i -eq 10 ]; then
        echo "❌ 헬스체크 실패"
        docker logs frontend-test
        docker stop frontend-test
        docker rm frontend-test
        exit 1
    fi
done

# 5. 애플리케이션 테스트
echo "🌐 애플리케이션 테스트 중..."
if curl -f http://localhost:3001 > /dev/null 2>&1; then
    echo "✅ 메인 페이지 접근 성공"
else
    echo "❌ 메인 페이지 접근 실패"
fi

# 6. 정리
echo "🧹 테스트 완료, 정리 중..."
docker stop frontend-test
docker rm frontend-test

echo "🎉 도커 환경 테스트 완료!"
echo "📋 다음 명령어로 전체 서비스 실행:"
echo "   docker-compose up --build"
