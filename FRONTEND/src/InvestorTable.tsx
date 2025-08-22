import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
} from 'chart.js';
import { InvestorData } from './types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

function InvestorTable() {
  const [investorData, setInvestorData] = useState<InvestorData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    axios.get('http://localhost:8000/investor/value/')
      .then(res => {
        setInvestorData(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("📛 투자자 가치 데이터 오류:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div>⏳ 투자자 가치 데이터를 불러오는 중입니다...</div>;
  }

  if (!investorData || investorData.length === 0) {
    return <div>📊 투자자 가치 데이터가 없습니다.</div>;
  }

  const chartData = {
    labels: investorData.map(item => item.date.slice(0, 10)),
    datasets: [
      {
        label: '기관',
        data: investorData.map(item => item.기관합계),
        borderColor: 'blue',
        backgroundColor: 'rgba(0, 0, 255, 0.1)',
        tension: 0.3
      },
      {
        label: '개인',
        data: investorData.map(item => item.개인),
        borderColor: 'red',
        backgroundColor: 'rgba(255, 0, 0, 0.1)',
        tension: 0.3
      },
      {
        label: '외국인',
        data: investorData.map(item => item.외국인합계),
        borderColor: 'green',
        backgroundColor: 'rgba(0, 255, 0, 0.1)',
        tension: 0.3
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: true },
      tooltip: {
        callbacks: {
          label: (context: any) => `${context.dataset.label}: ${context.parsed.y.toLocaleString()} 원`
        }
      }
    },
    scales: {
      y: {
        ticks: {
          callback: (value: any) => `${(value / 100000000).toFixed(0)}억원`
        }
      }
    }
  };

  return (
    <div style={{
      padding: '20px',
      border: '2px solid rgba(0, 0, 0, 0.4)',
      borderRadius: '10px',
      boxShadow: '0 0 10px rgba(0,0,0,0.05)',
      backgroundColor: 'white',
      marginBottom: '20px'
    }}>
      <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>🏦 KOSPI 투자자별 순매수 추이</h2>
      
      {/* 차트 */}
      <div style={{ marginBottom: '30px' }}>
        <Line data={chartData} options={chartOptions} />
      </div>

      {/* 테이블 */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <th style={{ padding: '12px', border: '1px solid #dee2e6' }}>날짜</th>
              <th style={{ padding: '12px', border: '1px solid #dee2e6', textAlign: 'right' }}>기관 (억원)</th>
              <th style={{ padding: '12px', border: '1px solid #dee2e6', textAlign: 'right' }}>개인 (억원)</th>
              <th style={{ padding: '12px', border: '1px solid #dee2e6', textAlign: 'right' }}>외국인 (억원)</th>
            </tr>
          </thead>
          <tbody>
            {investorData.map((item, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>
                  {item.date.slice(0, 10)}
                </td>
                <td style={{ 
                  padding: '12px', 
                  border: '1px solid #dee2e6', 
                  textAlign: 'right',
                  color: item.기관합계 > 0 ? 'blue' : 'red'
                }}>
                  {(item.기관합계 / 100000000).toFixed(1)}
                </td>
                <td style={{ 
                  padding: '12px', 
                  border: '1px solid #dee2e6', 
                  textAlign: 'right',
                  color: item.개인 > 0 ? 'blue' : 'red'
                }}>
                  {(item.개인 / 100000000).toFixed(1)}
                </td>
                <td style={{ 
                  padding: '12px', 
                  border: '1px solid #dee2e6', 
                  textAlign: 'right',
                  color: item.외국인합계 > 0 ? 'blue' : 'red'
                }}>
                  {(item.외국인합계 / 100000000).toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default InvestorTable;
