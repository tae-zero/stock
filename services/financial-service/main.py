from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import motor.motor_asyncio
import os
from datetime import datetime
import json
import pandas as pd

app = FastAPI(title="Financial Service", version="1.0.0")

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB 연결
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
client = motor.motor_asyncio.AsyncIOMotorClient(MONGODB_URL)
db = client.stock_analysis

# Pydantic 모델
class ReportData(BaseModel):
    code: str
    name: str
    title: str
    content: str
    date: str
    analyst: Optional[str] = None

class TreasureData(BaseModel):
    name: str
    ticker: str
    industry: str
    pbr: float
    per: float
    roe: float
    debt_ratio: float
    current_ratio: float

class TreasureResponse(BaseModel):
    data: List[TreasureData]
    total: int
    filters: Dict[str, Any]

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "financial-service"}

@app.get("/report/", response_model=List[ReportData])
async def get_report(code: str = Query(..., description="종목 코드")):
    """종목분석 리포트 조회"""
    try:
        report_collection = db.reports
        report_cursor = report_collection.find({"code": code}, {"_id": 0}).sort("date", -1)
        report_list = await report_cursor.to_list(length=None)
        
        if not report_list:
            raise HTTPException(status_code=404, detail="리포트를 찾을 수 없습니다")
        
        report_data = []
        for item in report_list:
            report_data.append(ReportData(
                code=item.get("code", ""),
                name=item.get("name", ""),
                title=item.get("title", ""),
                content=item.get("content", ""),
                date=item.get("date", ""),
                analyst=item.get("analyst")
            ))
        
        return report_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"리포트 조회 오류: {str(e)}")

@app.get("/api/treasure", response_model=TreasureResponse)
async def get_treasure_data(
    industry: Optional[str] = Query(None, description="산업 필터"),
    pbr_min: Optional[float] = Query(None, description="PBR 최소값"),
    pbr_max: Optional[float] = Query(None, description="PBR 최대값"),
    per_min: Optional[float] = Query(None, description="PER 최소값"),
    per_max: Optional[float] = Query(None, description="PER 최대값"),
    roe_min: Optional[float] = Query(None, description="ROE 최소값"),
    roe_max: Optional[float] = Query(None, description="ROE 최대값")
):
    """보물찾기 데이터 조회 (필터링 지원)"""
    try:
        treasure_collection = db.treasure_data
        
        # 필터 조건 구성
        filter_conditions = {}
        
        if industry:
            filter_conditions["industry"] = industry
        
        if pbr_min is not None or pbr_max is not None:
            pbr_filter = {}
            if pbr_min is not None:
                pbr_filter["$gte"] = pbr_min
            if pbr_max is not None:
                pbr_filter["$lte"] = pbr_max
            if pbr_filter:
                filter_conditions["pbr"] = pbr_filter
        
        if per_min is not None or per_max is not None:
            per_filter = {}
            if per_min is not None:
                per_filter["$gte"] = per_min
            if per_max is not None:
                per_filter["$lte"] = per_max
            if per_filter:
                filter_conditions["per"] = per_filter
        
        if roe_min is not None or roe_max is not None:
            roe_filter = {}
            if roe_min is not None:
                roe_filter["$gte"] = roe_min
            if roe_max is not None:
                roe_filter["$lte"] = roe_max
            if roe_filter:
                filter_conditions["roe"] = roe_filter
        
        # 데이터 조회
        treasure_cursor = treasure_collection.find(filter_conditions, {"_id": 0})
        treasure_list = await treasure_cursor.to_list(length=None)
        
        if not treasure_list:
            return TreasureResponse(data=[], total=0, filters=filter_conditions)
        
        treasure_data = []
        for item in treasure_list:
            treasure_data.append(TreasureData(
                name=item.get("name", ""),
                ticker=item.get("ticker", ""),
                industry=item.get("industry", ""),
                pbr=item.get("pbr", 0.0),
                per=item.get("per", 0.0),
                roe=item.get("roe", 0.0),
                debt_ratio=item.get("debt_ratio", 0.0),
                current_ratio=item.get("current_ratio", 0.0)
            ))
        
        # 필터 정보 구성
        filters = {
            "industry": industry,
            "pbr_range": {"min": pbr_min, "max": pbr_max},
            "per_range": {"min": per_min, "max": per_max},
            "roe_range": {"min": roe_min, "max": roe_max}
        }
        
        return TreasureResponse(
            data=treasure_data,
            total=len(treasure_data),
            filters=filters
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"보물찾기 데이터 조회 오류: {str(e)}")

@app.get("/treasure/industries")
async def get_treasure_industries():
    """보물찾기에서 사용할 수 있는 산업 목록 조회"""
    try:
        treasure_collection = db.treasure_data
        industries = await treasure_collection.distinct("industry")
        return {"industries": industries}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"산업 목록 조회 오류: {str(e)}")

@app.get("/treasure/statistics")
async def get_treasure_statistics():
    """보물찾기 데이터 통계 정보 조회"""
    try:
        treasure_collection = db.treasure_data
        
        # 전체 통계
        total_count = await treasure_collection.count_documents({})
        
        # PBR 통계
        pbr_stats = await treasure_collection.aggregate([
            {"$group": {
                "_id": None,
                "min": {"$min": "$pbr"},
                "max": {"$max": "$pbr"},
                "avg": {"$avg": "$pbr"}
            }}
        ]).to_list(length=1)
        
        # PER 통계
        per_stats = await treasure_collection.aggregate([
            {"$group": {
                "_id": None,
                "min": {"$min": "$per"},
                "max": {"$max": "$per"},
                "avg": {"$avg": "$per"}
            }}
        ]).to_list(length=1)
        
        # ROE 통계
        roe_stats = await treasure_collection.aggregate([
            {"$group": {
                "_id": None,
                "min": {"$min": "$roe"},
                "max": {"$max": "$roe"},
                "avg": {"$avg": "$roe"}
            }}
        ]).to_list(length=1)
        
        return {
            "total_count": total_count,
            "pbr": pbr_stats[0] if pbr_stats else {},
            "per": per_stats[0] if per_stats else {},
            "roe": roe_stats[0] if roe_stats else {}
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"통계 정보 조회 오류: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=9005)
