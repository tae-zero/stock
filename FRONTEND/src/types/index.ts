// 기업 정보 타입
export interface Company {
  기업명: string;
  종목코드?: string;
  업종명?: string;
  짧은요약?: string;
  개요?: any;
  [key: string]: any;
}

// 뉴스 타입
export interface NewsItem {
  title: string;
  link: string;
}

// 주가 데이터 타입
export interface PriceData {
  Date: string;
  Close: number;
}

// 투자자 분석 타입
export interface InvestorData {
  date: string;
  개인: number;
  외국인: number;
  기관: number;
  [key: string]: any;
}

// 순위 데이터 타입
export interface RankingData {
  기업명: string;
  매출액?: number;
  DPS?: number;
  영업이익률?: number;
}

// 순위 결과 타입
export interface Rankings {
  매출액_TOP5: RankingData[];
  DPS_TOP5: RankingData[];
  영업이익률_TOP5: RankingData[];
}

// 산업 분석 타입
export interface IndustryAnalysis {
  industry: string;
  description?: string;
  [key: string]: any;
}

// 기업 지표 타입
export interface CompanyMetrics {
  [key: string]: any;
}

// 리포트 데이터 타입
export interface ReportData {
  date: string;
  title: string;
  summary: string;
  opinion: string;
  target_price: string;
  closing_price: string;
  analyst: string;
}

// 보물찾기 데이터 타입
export interface TreasureData {
  기업명: string;
  업종명: string;
  PER: { [year: string]: any };
  PBR: { [year: string]: any };
  ROE: { [year: string]: any };
  시가총액: { [year: string]: any };
  지배주주지분: { [year: string]: any };
  지배주주순이익: { [year: string]: any };
}

// API 응답 타입
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status?: number;
}

// 재무 지표 타입
export interface MetricsData {
  PER: { [year: string]: number };
  PBR: { [year: string]: number };
  ROE: { [year: string]: number };
  [key: string]: any;
}

// 산업 지표 타입
export interface IndustryMetrics {
  PER: { [year: string]: number };
  PBR: { [year: string]: number };
  ROE: { [year: string]: number };
  companies: string[];
  [key: string]: any;
}
