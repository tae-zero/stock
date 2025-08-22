from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import motor.motor_asyncio
import os
from datetime import datetime
import json
import requests
from bs4 import BeautifulSoup
import time

app = FastAPI(title="News Service", version="1.0.0")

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
class NewsItem(BaseModel):
    title: str
    content: Optional[str] = None
    url: Optional[str] = None
    date: Optional[str] = None
    source: Optional[str] = None

class NewsResponse(BaseModel):
    news: List[NewsItem]
    total: int

@app.get("/health")
async def health_check():
    """서비스 상태 확인"""
    return {"status": "healthy", "service": "news-service"}

@app.get("/hot/", response_model=NewsResponse)
async def get_hot_news():
    """코스피 핫뉴스 조회"""
    try:
        news_collection = db.hot_news
        news_cursor = news_collection.find({}, {"_id": 0}).sort("date", -1).limit(20)
        news_list = await news_cursor.to_list(length=20)
        
        news_items = []
        for item in news_list:
            news_items.append(NewsItem(
                title=item.get("title", ""),
                content=item.get("content"),
                url=item.get("url"),
                date=item.get("date"),
                source=item.get("source")
            ))
        
        return NewsResponse(news=news_items, total=len(news_items))
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 오류: {str(e)}")

@app.get("/main_news/", response_model=NewsResponse)
async def get_main_news():
    """실적 발표 뉴스 조회"""
    try:
        news_collection = db.main_news
        news_cursor = news_collection.find({}, {"_id": 0}).sort("date", -1).limit(20)
        news_list = await news_cursor.to_list(length=20)
        
        news_items = []
        for item in news_list:
            news_items.append(NewsItem(
                title=item.get("title", ""),
                content=item.get("content"),
                url=item.get("url"),
                date=item.get("date"),
                source=item.get("source")
            ))
        
        return NewsResponse(news=news_items, total=len(news_items))
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 오류: {str(e)}")

@app.get("/news/", response_model=NewsResponse)
async def search_news(keyword: str = Query(..., description="검색할 키워드")):
    """키워드별 뉴스 검색"""
    try:
        # MongoDB에서 키워드 검색
        news_collection = db.news
        news_cursor = news_collection.find(
            {"$or": [
                {"title": {"$regex": keyword, "$options": "i"}},
                {"content": {"$regex": keyword, "$options": "i"}}
            ]}, 
            {"_id": 0}
        ).sort("date", -1).limit(20)
        
        news_list = await news_cursor.to_list(length=20)
        
        news_items = []
        for item in news_list:
            news_items.append(NewsItem(
                title=item.get("title", ""),
                content=item.get("content"),
                url=item.get("url"),
                date=item.get("date"),
                source=item.get("source")
            ))
        
        return NewsResponse(news=news_items, total=len(news_items))
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 오류: {str(e)}")

@app.post("/refresh_news")
async def refresh_news():
    """뉴스 데이터 새로고침 (Daum 뉴스 크롤링)"""
    try:
        # Daum 뉴스 크롤링
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        
        # 코스피 관련 뉴스 검색
        search_url = "https://search.daum.net/search?w=news&q=코스피&sort=recency"
        response = requests.get(search_url, headers=headers)
        soup = BeautifulSoup(response.content, 'html.parser')
        
        news_items = []
        news_links = soup.find_all('a', class_='f_link_b')
        
        for link in news_links[:10]:  # 상위 10개 뉴스
            title = link.get_text(strip=True)
            url = link.get('href')
            
            if title and url:
                news_items.append({
                    "title": title,
                    "url": url,
                    "date": datetime.now().strftime("%Y-%m-%d"),
                    "source": "Daum",
                    "type": "hot"
                })
        
        # MongoDB에 저장
        news_collection = db.hot_news
        await news_collection.delete_many({})  # 기존 데이터 삭제
        
        if news_items:
            await news_collection.insert_many(news_items)
        
        return {"message": f"{len(news_items)}개의 뉴스가 업데이트되었습니다"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"뉴스 새로고침 오류: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=9002)
