from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import httpx
import os
from typing import Dict, Any
import logging
from datetime import datetime

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="API Gateway", version="1.0.0")

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 서비스 설정
SERVICES = {
    "company": {
        "url": os.getenv("COMPANY_SERVICE_URL", "http://localhost:9001"),
        "endpoints": ["/company", "/companies", "/sales"]
    },
    "news": {
        "url": os.getenv("NEWS_SERVICE_URL", "http://localhost:9002"),
        "endpoints": ["/hot", "/main_news", "/news"]
    },
    "market": {
        "url": os.getenv("MARKET_SERVICE_URL", "http://localhost:9003"),
        "endpoints": ["/price", "/kospi", "/top_volume", "/marketcap"]
    },
    "analysis": {
        "url": os.getenv("ANALYSIS_SERVICE_URL", "http://localhost:9004"),
        "endpoints": ["/investors", "/investor", "/rankings", "/industry", "/company_metrics"]
    },
    "financial": {
        "url": os.getenv("FINANCIAL_SERVICE_URL", "http://localhost:9005"),
        "endpoints": ["/report", "/api/treasure", "/treasure"]
    }
}

@app.get("/health")
async def health_check():
    """API Gateway 상태 확인"""
    return {
        "status": "healthy",
        "service": "api-gateway",
        "timestamp": datetime.now().isoformat(),
        "services": list(SERVICES.keys())
    }

@app.get("/api/health")
async def api_health_check():
    """프론트엔드용 API 헬스체크"""
    return {
        "status": "healthy",
        "service": "api-gateway",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/services/health")
async def services_health_check():
    """모든 마이크로서비스 상태 확인"""
    health_status = {}
    
    async with httpx.AsyncClient(timeout=5.0) as client:
        for service_name, service_config in SERVICES.items():
            try:
                response = await client.get(f"{service_config['url']}/health")
                if response.status_code == 200:
                    health_status[service_name] = {
                        "status": "healthy",
                        "response_time": response.elapsed.total_seconds()
                    }
                else:
                    health_status[service_name] = {
                        "status": "unhealthy",
                        "status_code": response.status_code
                    }
            except Exception as e:
                health_status[service_name] = {
                    "status": "error",
                    "error": str(e)
                }
    
    return {
        "gateway": "healthy",
        "services": health_status,
        "timestamp": datetime.now().isoformat()
    }

def get_service_for_path(path: str) -> tuple[str, str]:
    """경로에 해당하는 서비스와 URL 반환"""
    for service_name, service_config in SERVICES.items():
        for endpoint in service_config["endpoints"]:
            if path.startswith(endpoint):
                return service_name, service_config["url"]
    
    # 기본값: company service
    return "company", SERVICES["company"]["url"]

@app.api_route("/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def proxy_request(request: Request, path: str):
    """모든 요청을 해당 마이크로서비스로 프록시"""
    try:
        # 서비스 결정
        service_name, service_url = get_service_for_path(f"/{path}")
        
        # 요청 URL 구성
        target_url = f"{service_url}/{path}"
        
        # 요청 헤더 복사 (민감한 정보 제외)
        headers = dict(request.headers)
        headers.pop("host", None)
        headers.pop("content-length", None)
        
        # 요청 바디 읽기
        body = None
        if request.method in ["POST", "PUT", "PATCH"]:
            body = await request.body()
        
        # 프록시 요청 전송
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.request(
                method=request.method,
                url=target_url,
                headers=headers,
                params=dict(request.query_params),
                content=body
            )
            
            # 응답 반환
            return JSONResponse(
                content=response.json() if response.headers.get("content-type", "").startswith("application/json") else response.text,
                status_code=response.status_code,
                headers=dict(response.headers)
            )
            
    except httpx.TimeoutException:
        logger.error(f"요청 타임아웃: {path}")
        raise HTTPException(status_code=504, detail="서비스 응답 시간 초과")
        
    except httpx.ConnectError:
        logger.error(f"서비스 연결 실패: {path}")
        raise HTTPException(status_code=503, detail="서비스에 연결할 수 없습니다")
        
    except Exception as e:
        logger.error(f"프록시 요청 오류: {path}, 오류: {str(e)}")
        raise HTTPException(status_code=500, detail=f"내부 서버 오류: {str(e)}")

@app.get("/")
async def root():
    """API Gateway 루트 엔드포인트"""
    return {
        "message": "🚀 API Gateway 실행 중",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat(),
        "services": {
            service_name: {
                "url": config["url"],
                "endpoints": config["endpoints"]
            }
            for service_name, config in SERVICES.items()
        },
        "endpoints": {
            "health": "/health",
            "services_health": "/services/health",
            "proxy": "모든 경로를 해당 서비스로 프록시"
        }
    }

@app.get("/metrics")
async def get_metrics():
    """API Gateway 메트릭스 (간단한 버전)"""
    return {
        "gateway": {
            "status": "running",
            "uptime": "since_start",
            "version": "1.0.0"
        },
        "services": {
            service_name: {
                "url": config["url"],
                "endpoint_count": len(config["endpoints"])
            }
            for service_name, config in SERVICES.items()
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=9000)
