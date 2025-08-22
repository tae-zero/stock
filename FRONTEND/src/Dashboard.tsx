import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

import InvestorTable from './InvestorTable.tsx';
import TopRankings from './TopRankings.tsx';
import { NewsItem, PriceData } from './types';

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Title, Tooltip, Legend);

interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    tension: number;
    pointRadius: number;
    borderWidth: number;
  }[];
}

interface TooltipPosition {
  x: number;
  y: number;
}

function Dashboard() {
  const [hotNews, setHotNews] = useState<NewsItem[]>([]);
  const [mainNews, setMainNews] = useState<NewsItem[]>([]);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [topVolume, setTopVolume] = useState<any[]>([]);
  const [topMarketCap, setTopMarketCap] = useState<any[]>([]);

  // 코스피 주석 이미지
  const [showTooltip, setShowTooltip] = useState<boolean>(false);
  const [tooltipPosition, setTooltipPosition] = useState<TooltipPosition>({ x: 0, y: 0 });

  const handleMouseEnter = (e: React.MouseEvent) => {
    setTooltipPosition({ x: e.clientX, y: e.clientY });
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    setTooltipPosition({ x: e.clientX, y: e.clientY });
  };

  useEffect(() => {
    axios.get('http://localhost:8000/hot/')
      .then(res => setHotNews(res.data))
      .catch(err => console.error("📛 핫뉴스 오류:", err));

    axios.get('http://localhost:8000/main_news/')
      .then(res => setMainNews(res.data))
      .catch(err => console.error("📛 실적뉴스 오류:", err));

    axios.get('http://localhost:8000/kospi/')
      .then(res => {
        const data: PriceData[] = res.data;
        if (!Array.isArray(data) || data.length === 0) {
          console.warn("⚠️ KOSPI 데이터 없음");
          return;
        }
        const labels = data.map(item => item.Date);
        const closes = data.map(item => parseFloat(item.Close.toString()));
        setChartData({
          labels,
          datasets: [
            {
              label: 'KOSPI 종가',
              data: closes,
              borderColor: 'blue',
              backgroundColor: 'rgba(0, 0, 255, 0.1)',
              tension: 0.3,
              pointRadius: 0,
              borderWidth: 2,
            },
          ],
        });
      })
      .catch(err => console.error("📛 KOSPI 오류:", err));

    // 거래량 TOP 5 데이터 가져오기
    axios.get('http://localhost:8000/top_volume')
      .then(res => setTopVolume(res.data))
      .catch(err => console.error("📛 거래량 TOP5 오류:", err));

    // 시가총액 TOP 10 데이터 가져오기
    axios.get('http://localhost:8000/marketcap/')
      .then(res => setTopMarketCap(res.data))
      .catch(err => console.error("📛 시가총액 TOP10 오류:", err));
  }, []);

  return (
    <>
      <div
        className="dashboard-container"
        style={{
          maxWidth: '1400px',
          padding: '20px',
          border: '2px solid rgba(0, 0, 0, 0.4)',       // ✅ 검은 테두리
          borderRadius: '10px',             // ✅ 모서리 둥글게
          boxShadow: '0 0 10px rgba(0,0,0,0.05)', // ✅ 그림자
          backgroundColor: 'white'          // ✅ 배경 흰색
        }}>
        <div className="insight-panel">
          <section>
            <TopRankings />
          </section>
        </div>

        <main className="content-wrapper">
          {/* 상단 섹션 - 거래량 TOP 5, 확산 뉴스, 시가총액 TOP 10 */}
          <section style={{
            display: 'flex',
            gap: '20px',
            marginBottom: '30px',
            flexWrap: 'wrap',
          }}>
            {/* 왼쪽 - 거래량 TOP 5 */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>📊 거래량 TOP 5</h2>
              <div style={{
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#f8f9fa'
              }}>
                {topVolume.length > 0 ? (
                  <table style={{ width: '100%', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #ddd' }}>
                        <th style={{ padding: '8px', textAlign: 'left' }}>기업명</th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>거래량</th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>등락률</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topVolume.map((item, index) => (
                        <tr key={index}>
                          <td style={{ padding: '8px' }}>{item.name}</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>{(item.volume / 1000000).toFixed(1)}M</td>
                          <td style={{ 
                            padding: '8px', 
                            textAlign: 'right', 
                            color: item.change_rate > 0 ? 'red' : item.change_rate < 0 ? 'blue' : 'black'
                          }}>
                            {item.change_rate > 0 ? '+' : ''}{item.change_rate.toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>거래량 데이터를 불러오는 중입니다...</p>
                )}
              </div>
            </div>

            {/* 중앙 - 확산 뉴스 */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>📰 확산 뉴스</h2>
              <div style={{
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#f8f9fa'
              }}>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
                    <span style={{ color: 'red', marginRight: '8px' }}>•</span>
                    코스피, 코스닥 상승... 반도체주 강세
                  </li>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
                    <span style={{ color: 'red', marginRight: '8px' }}>•</span>
                    코스피 2,800선 회복... 외국인 매수세
                  </li>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
                    <span style={{ color: 'blue', marginRight: '8px' }}>•</span>
                    삼성전자 실적 발표... 시장 기대감 상승
                  </li>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
                    <span style={{ color: 'red', marginRight: '8px' }}>•</span>
                    LG에너지솔루션, 전기차 배터리 시장 선점
                  </li>
                  <li style={{ padding: '8px 0' }}>
                    <span style={{ color: 'blue', marginRight: '8px' }}>•</span>
                    금리 인하 기대감... 금융주 상승
                  </li>
                </ul>
              </div>
            </div>

            {/* 오른쪽 - 시가총액 TOP 10 */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>💰 시가총액 TOP 10</h2>
              <div style={{
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#f8f9fa'
              }}>
                {topMarketCap.length > 0 ? (
                  <table style={{ width: '100%', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #ddd' }}>
                        <th style={{ padding: '8px', textAlign: 'left' }}>순위</th>
                        <th style={{ padding: '8px', textAlign: 'left' }}>기업명</th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>시가총액</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topMarketCap.slice(0, 10).map((item, index) => (
                        <tr key={index}>
                          <td style={{ padding: '8px' }}>{index + 1}</td>
                          <td style={{ padding: '8px' }}>{item.name}</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>
                            {(item.market_cap / 100000000000000).toFixed(2)}조원
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>시가총액 데이터를 불러오는 중입니다...</p>
                )}
              </div>
            </div>
          </section>

          {/* 중앙 섹션 - 테마별 TOP 5, 영업이익 TOP 5, DPS TOP 5 */}
          <section style={{
            display: 'flex',
            gap: '20px',
            marginBottom: '30px',
            flexWrap: 'wrap',
          }}>
            {/* 왼쪽 - 테마별 TOP 5 */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>🎯 테마별 TOP 5</h2>
              <div style={{
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#f8f9fa'
              }}>
                <table style={{ width: '100%', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #ddd' }}>
                      <th style={{ padding: '8px', textAlign: 'left' }}>기업명</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>거래량</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ padding: '8px' }}>삼성전자</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>15.2M</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>SK하이닉스</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>8.7M</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>LG에너지솔루션</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>6.3M</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>NAVER</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>5.1M</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>카카오</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>4.8M</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 중앙 - 영업이익 TOP 5 */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>📈 영업이익 TOP 5</h2>
              <div style={{
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#f8f9fa'
              }}>
                <table style={{ width: '100%', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #ddd' }}>
                      <th style={{ padding: '8px', textAlign: 'left' }}>기업명</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>영업이익</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ padding: '8px' }}>삼성전자</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>35.2조원</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>SK하이닉스</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>21.1조원</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>LG에너지솔루션</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>37.2조원</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>삼성바이오로직스</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>41.7조원</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>NAVER</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>28.9조원</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 오른쪽 - DPS TOP 5 */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>💎 DPS TOP 5</h2>
              <div style={{
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#f8f9fa'
              }}>
                <table style={{ width: '100%', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #ddd' }}>
                      <th style={{ padding: '8px', textAlign: 'left' }}>기업명</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>DPS</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ padding: '8px' }}>한국전력</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>2,000원</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>NAVER</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>1,500원</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>삼성전자</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>1,200원</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>SK하이닉스</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>1,000원</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px' }}>LG에너지솔루션</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>800원</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 뉴스 좌우 배치 컨테이너 */}
          <section style={{
            display: 'flex',
            gap: '40px',
            marginBottom: '40px',
            flexWrap: 'wrap',
          }}>
            {/* 왼쪽 - 핫 뉴스 */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>📌 최신 핫뉴스</h2>
              <ul>
                {hotNews.length > 0 ? hotNews.map((item, idx) => (
                  <li key={idx}>
                    <a href={item.link} target="_blank" rel="noreferrer">{item.title}</a>
                  </li>
                )) : <li>뉴스를 불러오는 중입니다...</li>}
              </ul>
            </div>

            {/* 오른쪽 - 실적 발표 뉴스 */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>📰 실적 발표 뉴스</h2>
              <ul>
                {mainNews.length > 0 ? mainNews.map((item, idx) => (
                  <li key={idx}>
                    <a href={item.link} target="_blank" rel="noreferrer">{item.title}</a>
                  </li>
                )) : <li>뉴스를 불러오는 중입니다...</li>}
              </ul>
            </div>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', display: 'inline-block'  }}
            onMouseEnter={handleMouseEnter}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            >📈 KOSPI 최근 1년 시세 차트</h2>
             {showTooltip && (
              <div
                style={{
                  position: 'fixed',
                  top: tooltipPosition.y + 20,
                  left: tooltipPosition.x + 20,
                  backgroundColor: 'white',
                  border: '1px solid #ccc',
                  padding: '8px',
                  borderRadius: '6px',
                  boxShadow: '0 0 6px rgba(0,0,0,0.15)',
                  zIndex: 1000,
                }}
              >
                <img src="/코스피위아래.jpg" alt="EASTEREGG" style={{ width: '400px' }} />
              </div>
            )}

            {chartData ? (
              <>
                <Line
                  data={chartData}
                  options={{
                    responsive: true,
                    plugins: {datalabels: { // disables추가
                               display: false // ✅ 데이터 라벨 숨기기
                              },
                      legend: { display: true },
                      title: { display: true},
                      tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                          title: (context: any) => `날짜: ${context[0].label}`,
                          label: (context: any) => `KOSPI 지수: ${context.parsed.y.toLocaleString()} pt`,
                        },
                      },
                    },
                    interaction: {
                      mode: 'nearest',
                      axis: 'x',
                      intersect: false,
                    },
                    scales: {
                      x: {
                        ticks: { display: false },
                        grid: { display: false },
                      },
                      y: {
                        ticks: {
                          callback: (value: any) => value.toLocaleString() + ' pt',
                        },
                      },
                    },
                  }}
                />
                <p style={{ fontSize: '14px', color: '#666', marginTop: '16px' }}>
                  KOSPI 지수는 <strong>(현재 상장기업 총 시가총액 ÷ 기준 시가총액) × 100</strong> 으로 계산한거야!<br />
                  예를 들어 KOSPI가 2,600이라는 건 기준 시점인 <strong>1980년 1월 4일 대비 26배 성장</strong>했다는 의미야!
                </p>
              </>
            ) : (
              <p>📉 KOSPI 데이터를 불러오는 중입니다...</p>
            )}
          </section>

          <section>
            <InvestorTable />
          </section>
        </main>
      </div>
    </>
  );
}

export default Dashboard;
