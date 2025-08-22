import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  BarElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(
  BarElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  ChartDataLabels
);

interface ShareholderChartProps {
  code: string;
  companyName: string;
}

interface ChartData {
  labels: string[];
  지분율: number[];
  대표주주수: number[];
  y1Max: number;
}

interface ShareholderRow {
  주주구분: string;
  지분율: number;
  대표주주수: number;
}

function ShareholderChart({ code, companyName }: ShareholderChartProps) {
  const [chartData, setChartData] = useState<ChartData | 'not-found' | 'error' | null>(null);

  useEffect(() => {
    axios.get('/지분현황.json')
      .then(res => {
        const data: { [key: string]: ShareholderRow[] } = res.data;
        const key = `A${code}`;
        const rows = data[key];

        if (!rows || !Array.isArray(rows)) {
          setChartData('not-found');
          return;
        }

        const labels = rows.map(row => row.주주구분?.trim() ?? '알 수 없음');
        const 지분율 = rows.map(row => Number(row.지분율 ?? 0));
        const 대표주주수 = rows.map(row => Number(row.대표주주수 ?? 0));
        const max대표자수 = Math.max(...대표주주수);
        const y1Max = Math.max(10, Math.ceil(max대표자수 / 100) * 100);

        console.log('📊 대표주주수:', 대표주주수);

        setChartData({
          labels,
          지분율,
          대표주주수,
          y1Max
        });
      })
      .catch(err => {
        console.error('지분 데이터 불러오기 실패:', err);
        setChartData('error');
      });
  }, [code]);

  if (chartData === 'not-found') return <p>❌ {companyName}의 지분 정보가 없습니다.</p>;
  if (chartData === 'error') return <p>⚠️ 지분 정보를 불러오는 중 오류가 발생했습니다.</p>;
  if (!chartData) return <p>⏳ 지분 데이터를 불러오는 중입니다...</p>;

  const { labels, 지분율, 대표주주수, y1Max } = chartData;

  return (
    <div style={{ marginTop: '60px', fontSize: '25px'}}>
      <h3>📊 {companyName} 지분율 및 대표자 수</h3>
      <Chart
        type='bar'
        data={{
          labels,
          datasets: [
            {
              type: 'bar',
              label: '지분율 (%)',
              data: 지분율,
              backgroundColor: 'rgba(135,206,250, 0.7)',
              yAxisID: 'y',
              datalabels: {
                anchor: 'end',
                align: 'top',
                color: '#000',
                font: {
                  size: 11,
                  weight: 'bold'
                },
                formatter: (value: number) => `${value}%`
              }
            },
            {
              type: 'line',
              label: '대표 주주 수',
              data: 대표주주수,
              borderColor: 'rgba(255, 99, 132, 1)',
              backgroundColor: 'rgba(255, 99, 132, 0.3)',
              yAxisID: 'y1',
              pointRadius: 6,
              pointHoverRadius: 8,
              datalabels: {
                anchor: 'end',
                align: 'top',
                color: '#d63384',
                font: {
                  size: 11,
                  weight: 'bold'
                },
                formatter: (value: number) => `${value}명`
              }
            }
          ]
        }}
        options={{
          responsive: true,
          interaction: {
            mode: 'index' as const,
            intersect: false,
          },
          plugins: {
            title: {
              display: true,
              text: '지분율과 대표주주 수 비교'
            },
            legend: {
              display: true
            },
            datalabels: {
              display: true
            }
          },
          scales: {
            x: {
              display: true,
              title: {
                display: true,
                text: '주주 구분'
              }
            },
            y: {
              type: 'linear' as const,
              display: true,
              position: 'left' as const,
              title: {
                display: true,
                text: '지분율 (%)'
              },
              min: 0,
              max: 100
            },
            y1: {
              type: 'linear' as const,
              display: true,
              position: 'right' as const,
              title: {
                display: true,
                text: '대표주주 수 (명)'
              },
              min: 0,
              max: y1Max,
              grid: {
                drawOnChartArea: false,
              },
            },
          },
        }}
      />
    </div>
  );
}

export default ShareholderChart;
