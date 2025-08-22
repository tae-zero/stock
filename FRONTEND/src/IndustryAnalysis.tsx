import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import IndustryExplain from './IndustryExplain';


ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, ChartDataLabels);

const metricList = ["PER", "PBR", "ROE", "DPS"];

interface CompanyMetrics {
  PER: number;
  PBR: number;
  ROE: number;
}

interface IndustryData {
  companies: string[];
  [key: string]: any;
}

interface AllData {
  [industry: string]: IndustryData;
}



function IndustryAnalysis() {
  const router = useRouter();
  const { industry, company: initialCompany } = router.query;

  const [analysis, setAnalysis] = useState<any>(null);
  const [allData, setAllData] = useState<AllData | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<string>("PER");
  const [error, setError] = useState<boolean>(false);

  const [companyList, setCompanyList] = useState<string[]>([]);
  const [selectedCompanyLeft, setSelectedCompanyLeft] = useState<string>(
    Array.isArray(initialCompany) ? initialCompany[0] || "" : initialCompany || ""
  );
  const [selectedCompanyRight, setSelectedCompanyRight] = useState<string>("");
  const [leftMetrics, setLeftMetrics] = useState<CompanyMetrics | null>(null);
  const [rightMetrics, setRightMetrics] = useState<CompanyMetrics | null>(null);
  const [industryMetrics, setIndustryMetrics] = useState<any>(null);

  useEffect(() => {
    if (!industry || typeof industry !== 'string') return;
    
    axios.get("/industry_metrics.json")
      .then(res => {
        const data = res.data;
        const companies = data[industry]?.companies || [];
        const sorted = [...companies].sort();
        setCompanyList(sorted);
        if (!initialCompany && sorted.length > 0) {
          setSelectedCompanyLeft(sorted[0]);
        }
      })
      .catch(err => {
        console.error("📛 industry_metrics.json 로드 실패:", err);
        setError(true);
      });
  }, [industry, initialCompany]);

  useEffect(() => {
    if (initialCompany) {
      const company = Array.isArray(initialCompany) ? initialCompany[0] : initialCompany;
      setSelectedCompanyLeft(company || "");
      setSelectedCompanyRight("");
    } else {
      setSelectedCompanyLeft("");
      setSelectedCompanyRight("");
      setLeftMetrics(null);
      setRightMetrics(null);
    }
  }, [industry, initialCompany]);

  useEffect(() => {
    axios.get("/기업별_재무지표.json")
      .then(res => {
        const data = res.data;
        if (selectedCompanyLeft && data[selectedCompanyLeft]) {
          const { PER, PBR, ROE } = data[selectedCompanyLeft];
          setLeftMetrics({ PER, PBR, ROE });
        }
      })
      .catch(err => {
        console.error("📛 왼쪽 기업 지표 로드 실패:", err);
      });
  }, [selectedCompanyLeft]);

  useEffect(() => {
    axios.get("/기업별_재무지표.json")
      .then(res => {
        const data = res.data;
        if (selectedCompanyRight && data[selectedCompanyRight]) {
          const { PER, PBR, ROE } = data[selectedCompanyRight];
          setRightMetrics({ PER, PBR, ROE });
        }
      })
      .catch(err => {
        console.error("📛 오른쪽 기업 지표 로드 실패:", err);
      });
  }, [selectedCompanyRight]);

  useEffect(() => {
    axios.get("/industry_metrics.json")
      .then(res => {
        const data = res.data;
        if (industry && typeof industry === 'string' && data[industry]) {
          setIndustryMetrics(data[industry]);
        }
        setAllData(data);
      })
      .catch(err => {
        console.error("📛 전체 업종 데이터 로드 실패:", err);
      });
  }, [industry]);

  useEffect(() => {
    if (industry && typeof industry === 'string' && allData && allData[industry]) {
      const industryData = allData[industry];
      const companies = industryData.companies || [];
      
      if (companies.length > 0) {
        const analysisData = companies.map((company: string) => {
          const companyData = allData[company];
          if (companyData && companyData[selectedMetric]) {
            return {
              company,
              value: companyData[selectedMetric]
            };
          }
          return null;
        }).filter(Boolean);

        const sorted = analysisData.sort((a: any, b: any) => (b?.value || 0) - (a?.value || 0));
        setAnalysis(sorted);
      }
    }
  }, [industry, allData, selectedMetric]);

  if (error) {
    return <div>❌ 업종 분석 데이터를 불러올 수 없습니다.</div>;
  }

  if (!industry) {
    return <div>❌ 업종 정보가 없습니다.</div>;
  }

  return (
    <div style={{
      maxWidth: '1400px',
      margin: '0 auto',
      padding: '20px',
      border: '2px solid rgba(0, 0, 0, 0.4)',
      borderRadius: '10px',
      boxShadow: '0 0 10px rgba(0,0,0,0.05)',
      backgroundColor: 'white'
    }}>
      <h1 style={{ fontSize: '32px', marginBottom: '20px' }}>
        🏭 {industry} 업종 분석
      </h1>

      {/* 업종 설명 */}
      <IndustryExplain industry={typeof industry === 'string' ? industry : ''} />

      {/* 지표 선택 */}
      <div style={{ marginBottom: '20px' }}>
        <h3>📊 분석 지표 선택</h3>
        <div style={{ display: 'flex', gap: '10px' }}>
          {metricList.map(metric => (
            <button
              key={metric}
              onClick={() => setSelectedMetric(metric)}
              style={{
                padding: '8px 16px',
                backgroundColor: selectedMetric === metric ? '#007bff' : '#f8f9fa',
                color: selectedMetric === metric ? 'white' : '#333',
                border: '1px solid #dee2e6',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              {metric}
            </button>
          ))}
        </div>
      </div>

      {/* 기업 비교 */}
      <div style={{ display: 'flex', gap: '40px', marginBottom: '40px' }}>
        {/* 왼쪽 기업 */}
        <div style={{ flex: 1 }}>
          <h3>🏢 기업 A</h3>
          <select
            value={selectedCompanyLeft}
            onChange={(e) => setSelectedCompanyLeft(e.target.value)}
            style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
          >
            <option value="">기업 선택</option>
            {companyList.map(company => (
              <option key={company} value={company}>{company}</option>
            ))}
          </select>
          
          {leftMetrics && (
            <div style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '4px' }}>
              <p><strong>PER:</strong> {leftMetrics.PER?.toFixed(2) || 'N/A'}</p>
              <p><strong>PBR:</strong> {leftMetrics.PBR?.toFixed(2) || 'N/A'}</p>
              <p><strong>ROE:</strong> {leftMetrics.ROE?.toFixed(2) || 'N/A'}</p>
            </div>
          )}
        </div>

        {/* 오른쪽 기업 */}
        <div style={{ flex: 1 }}>
          <h3>🏢 기업 B</h3>
          <select
            value={selectedCompanyRight}
            onChange={(e) => setSelectedCompanyRight(e.target.value)}
            style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
          >
            <option value="">기업 선택</option>
            {companyList.map(company => (
              <option key={company} value={company}>{company}</option>
            ))}
          </select>
          
          {rightMetrics && (
            <div style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '4px' }}>
              <p><strong>PER:</strong> {rightMetrics.PER?.toFixed(2) || 'N/A'}</p>
              <p><strong>PBR:</strong> {rightMetrics.PBR?.toFixed(2) || 'N/A'}</p>
              <p><strong>ROE:</strong> {rightMetrics.ROE?.toFixed(2) || 'N/A'}</p>
            </div>
          )}
        </div>
      </div>

      {/* 업종 평균 차트 */}
      {industryMetrics && (
        <div style={{ marginBottom: '40px' }}>
          <h3>📈 {industry} 업종 평균 {selectedMetric}</h3>
          <Line
            data={{
              labels: ['2022', '2023', '2024'],
              datasets: [{
                label: `${industry} 평균`,
                data: [
                  industryMetrics[selectedMetric]?.['2022'] || 0,
                  industryMetrics[selectedMetric]?.['2023'] || 0,
                  industryMetrics[selectedMetric]?.['2024'] || 0
                ],
                borderColor: 'blue',
                backgroundColor: 'rgba(0, 0, 255, 0.1)',
                tension: 0.3
              }]
            }}
            options={{
              responsive: true,
              plugins: {
                legend: { display: true },
                tooltip: {
                  callbacks: {
                    label: (context: any) => `${context.parsed.y.toFixed(2)}`
                  }
                }
              },
              scales: {
                y: {
                  beginAtZero: true
                }
              }
            }}
          />
        </div>
      )}

      {/* 업종 내 기업 순위 */}
      {analysis && analysis.length > 0 && (
        <div>
          <h3>🏆 {industry} 업종 내 {selectedMetric} 순위</h3>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: '12px', border: '1px solid #dee2e6', textAlign: 'left' }}>순위</th>
                  <th style={{ padding: '12px', border: '1px solid #dee2e6', textAlign: 'left' }}>기업명</th>
                  <th style={{ padding: '12px', border: '1px solid #dee2e6', textAlign: 'right' }}>{selectedMetric}</th>
                </tr>
              </thead>
              <tbody>
                {analysis.map((item: any, index: number) => (
                  <tr key={item?.company} style={{ borderBottom: '1px solid #dee2e6' }}>
                    <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>{index + 1}</td>
                    <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>{item?.company}</td>
                    <td style={{ padding: '12px', border: '1px solid #dee2e6', textAlign: 'right' }}>
                      {item?.value?.toFixed(2) || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default IndustryAnalysis;
