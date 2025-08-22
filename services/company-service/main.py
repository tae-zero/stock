from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import motor.motor_asyncio
import os
from datetime import datetime
import json

app = FastAPI(title="Company Service", version="1.0.0")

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
class Company(BaseModel):
    name: str
    ticker: Optional[str] = None
    industry: Optional[str] = None
    description: Optional[str] = None
    outline: Optional[Dict[str, Any]] = None

class CompanyResponse(BaseModel):
    name: str
    ticker: Optional[str] = None
    industry: Optional[str] = None
    description: Optional[str] = None
    outline: Optional[Dict[str, Any]] = None
    summary: Optional[str] = None

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "company-service"}

@app.get("/company/{name}", response_model=CompanyResponse)
async def get_company(name: str):
    """기업 상세 정보 조회"""
    try:
        # 기업 기본 정보 조회
        company_collection = db.companies
        company = await company_collection.find_one({"name": name})
        
        if not company:
            raise HTTPException(status_code=404, detail="기업을 찾을 수 없습니다")
        
        # 기업 개요 조회
        outline_collection = db.company_outlines
        outline = await outline_collection.find_one({"name": name})
        
        # 기업 설명 조회
        description_collection = db.company_descriptions
        description_doc = await description_collection.find_one({"name": name})
        
        response = CompanyResponse(
            name=company.get("name", name),
            ticker=company.get("ticker"),
            industry=company.get("industry"),
            description=description_doc.get("description") if description_doc else None,
            outline=outline.get("outline") if outline else None,
            summary=description_doc.get("summary") if description_doc else None
        )
        
        return response
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 오류: {str(e)}")

@app.get("/companies/names")
async def get_company_names():
    """모든 기업명 조회"""
    try:
        company_collection = db.companies
        companies = await company_collection.find({}, {"name": 1, "_id": 0}).to_list(length=None)
        return {"companies": [company["name"] for company in companies]}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 오류: {str(e)}")

@app.get("/sales/{name}")
async def get_company_sales(name: str):
    """기업별 매출 데이터 조회"""
    try:
        sales_collection = db.company_sales
        sales_data = await sales_collection.find_one({"name": name})
        
        if not sales_data:
            raise HTTPException(status_code=404, detail="매출 데이터를 찾을 수 없습니다")
        
        return sales_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 오류: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=9001)
