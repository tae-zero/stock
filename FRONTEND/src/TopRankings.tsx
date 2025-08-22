import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface RankingData {
  기업명: string;
  업종명: string;
  매출액: number;
  DPS: number;
  영업이익률: number;
}

function TopRankings() {
  const [rankings, setRankings] = useState<RankingData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    axios.get('http://localhost:8000/rankings/')
      .then(res => {
        setRankings(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("📛 순위 데이터 오류:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div>⏳ 순위 데이터를 불러오는 중입니다...</div>;
  }

  if (!rankings || rankings.length === 0) {
    return <div>📊 순위 데이터가 없습니다.</div>;
  }

  return (
    <div style={{
      padding: '20px',
      border: '2px solid rgba(0, 0, 0, 0.4)',
      borderRadius: '10px',
      boxShadow: '0 0 10px rgba(0,0,0,0.05)',
      backgroundColor: 'white',
      marginBottom: '20px'
    }}>
      <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>🏆 TOP 10 순위</h2>
      
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        {/* 매출액 TOP 10 */}
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h3 style={{ fontSize: '18px', marginBottom: '15px', color: '#007bff' }}>💰 매출액 TOP 10</h3>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {rankings
              .sort((a, b) => (b.매출액 || 0) - (a.매출액 || 0))
              .slice(0, 10)
              .map((item, index) => (
                <div key={index} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px',
                  borderBottom: '1px solid #eee',
                  backgroundColor: index < 3 ? '#fff3cd' : 'transparent'
                }}>
                  <span style={{ fontWeight: index < 3 ? 'bold' : 'normal' }}>
                    {index + 1}. {item.기업명}
                  </span>
                  <span style={{ color: '#666' }}>
                    {item.매출액 ? `${(item.매출액 / 10000).toFixed(0)}조원` : 'N/A'}
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* DPS TOP 10 */}
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h3 style={{ fontSize: '18px', marginBottom: '15px', color: '#28a745' }}>💎 DPS TOP 10</h3>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {rankings
              .filter(item => item.DPS && item.DPS > 0)
              .sort((a, b) => (b.DPS || 0) - (a.DPS || 0))
              .slice(0, 10)
              .map((item, index) => (
                <div key={index} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px',
                  borderBottom: '1px solid #eee',
                  backgroundColor: index < 3 ? '#d4edda' : 'transparent'
                }}>
                  <span style={{ fontWeight: index < 3 ? 'bold' : 'normal' }}>
                    {index + 1}. {item.기업명}
                  </span>
                  <span style={{ color: '#666' }}>
                    {item.DPS ? `${item.DPS.toFixed(0)}원` : 'N/A'}
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* 영업이익률 TOP 10 */}
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h3 style={{ fontSize: '18px', marginBottom: '15px', color: '#dc3545' }}>📈 영업이익률 TOP 10</h3>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {rankings
              .filter(item => item.영업이익률 && item.영업이익률 > 0)
              .sort((a, b) => (b.영업이익률 || 0) - (a.영업이익률 || 0))
              .slice(0, 10)
              .map((item, index) => (
                <div key={index} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px',
                  borderBottom: '1px solid #eee',
                  backgroundColor: index < 3 ? '#f8d7da' : 'transparent'
                }}>
                  <span style={{ fontWeight: index < 3 ? 'bold' : 'normal' }}>
                    {index + 1}. {item.기업명}
                  </span>
                  <span style={{ color: '#666' }}>
                    {item.영업이익률 ? `${item.영업이익률.toFixed(1)}%` : 'N/A'}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TopRankings;
