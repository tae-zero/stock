import React, { useEffect, useState } from 'react';
import axios from 'axios';

import FinancialGraph from './FinancialGraph';

interface TreasureData {
  기업명: string;
  업종명: string;
  PER: { [key: string]: number };
  PBR: { [key: string]: number };
  ROE: { [key: string]: number };
}

interface IndustryMetrics {
  [key: string]: {
    PER: { [key: string]: number };
    PBR: { [key: string]: number };
    ROE: { [key: string]: number };
  };
}

function TreasureHunt() {
  const [data, setData] = useState<TreasureData[]>([]);
  const [filtered, setFiltered] = useState<TreasureData[]>([]);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [industryFilter, setIndustryFilter] = useState<string>('전체');
  const [industries, setIndustries] = useState<string[]>([]);
  const [pbrMin, setPbrMin] = useState<number>(0);
  const [pbrMax, setPbrMax] = useState<number>(3);
  const [perMin, setPerMin] = useState<number>(0);
  const [perMax, setPerMax] = useState<number>(50);
  const [roeMin, setRoeMin] = useState<number>(0);
  const [roeMax, setRoeMax] = useState<number>(30);
  const [industryMetrics, setIndustryMetrics] = useState<IndustryMetrics | null>(null);

  useEffect(() => {
    axios.get('/industry_metrics.json')
      .then(res => setIndustryMetrics(res.data));

    const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
    axios.get(`${apiUrl}/api/treasure`)
      .then(res => {
        const json: TreasureData[] = res.data;
        const cleaned = json.filter(item => {
          const hasAnyPER = Object.values(item.PER || {}).some(v => typeof v === 'number');
          const hasAnyPBR = Object.values(item.PBR || {}).some(v => typeof v === 'number');
          const hasAnyROE = Object.values(item.ROE || {}).some(v => typeof v === 'number');
          return hasAnyPER && hasAnyPBR && hasAnyROE;
        });
        setData(cleaned);
        setFiltered(cleaned);
        const uniqueIndustries = Array.from(new Set(cleaned.map(item => item.업종명))).sort();
        setIndustries(['전체', ...uniqueIndustries]);
      })
      .catch(err => console.error('❌ 데이터 로딩 오류:', err));
  }, []);

  const applyFilters = () => {
    const filteredData = data.filter(item => {
      const perAvg = parseFloat(getThreeYearAvg(item.PER));
      const pbrAvg = parseFloat(getThreeYearAvg(item.PBR));
      const roeAvg = parseFloat(getThreeYearAvg(item.ROE));

      // 하나라도 평균값이 NaN이거나 0이면 제외
      const isValid =
        ![perAvg, pbrAvg, roeAvg].some(val => isNaN(val) || val === 0);

      const matchIndustry =
        industryFilter === '전체' || item.업종명 === industryFilter;

      return (
        matchIndustry &&
        isValid &&
        perAvg >= perMin && perAvg <= perMax &&
        pbrAvg >= pbrMin && pbrAvg <= pbrMax &&
        roeAvg >= roeMin && roeAvg <= roeMax
      );
    });

    setFiltered(filteredData);
  };

  const getThreeYearAvg = (obj: { [key: string]: number }): string => {
    const years = ['2022', '2023', '2024'];
    const values = years.map(year => obj?.[year]).filter(v => typeof v === 'number');
    if (!values.length) return '-';
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    return avg.toFixed(2);
  };

  // 평균 계산 함수: 먼저 선언
  const getAverage = (obj: { [key: string]: number }): string => {
    const nums = Object.values(obj ?? {}).map(Number).filter(v => !isNaN(v));
    const sum = nums.reduce((a, b) => a + b, 0);
    return nums.length ? (sum / nums.length).toFixed(2) : '-';
  };

  // 평균값 붙인 라벨 생성
  const formatMetricHeaders = (metrics: IndustryMetrics | null, 업종명: string) => {
    if (!metrics || !metrics[업종명]) return {
      PBR: 'PBR',
      PER: 'PER',
      ROE: 'ROE',
    };
    const avg = metrics[업종명];
    return {
      PBR: `PBR (KOSPI 산업평균: ${getAverage(avg.PBR)})`,
      PER: `PER (KOSPI 산업평균: ${getAverage(avg.PER)})`,
      ROE: `ROE (KOSPI 산업평균: ${getAverage(avg.ROE)})`,
    };
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortData = (dataToSort: TreasureData[]) => {
    if (!sortField) return dataToSort;

    return [...dataToSort].sort((a, b) => {
      const aValue = parseFloat(getThreeYearAvg(a[sortField as keyof TreasureData] as { [key: string]: number }));
      const bValue = parseFloat(getThreeYearAvg(b[sortField as keyof TreasureData] as { [key: string]: number }));

      if (isNaN(aValue) && isNaN(bValue)) return 0;
      if (isNaN(aValue)) return 1;
      if (isNaN(bValue)) return -1;

      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    });
  };

  const sortedData = sortData(filtered);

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
        🎯 보물찾기 - 투자 가치가 있는 기업들을 찾아보세요!
      </h1>

      {/* 필터 섹션 */}
      <div style={{ marginBottom: '30px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <h3>🔍 필터 설정</h3>
        
        {/* 업종 필터 */}
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>업종:</label>
          <select
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
          >
            {industries.map(industry => (
              <option key={industry} value={industry}>{industry}</option>
            ))}
          </select>
        </div>

        {/* PER 필터 */}
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>PER 범위: {perMin} - {perMax}</label>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <input
              type="range"
              min="0"
              max="100"
              value={perMin}
              onChange={(e) => setPerMin(Number(e.target.value))}
              style={{ flex: 1 }}
            />
            <input
              type="range"
              min="0"
              max="100"
              value={perMax}
              onChange={(e) => setPerMax(Number(e.target.value))}
              style={{ flex: 1 }}
            />
          </div>
        </div>

        {/* PBR 필터 */}
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>PBR 범위: {pbrMin} - {pbrMax}</label>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <input
              type="range"
              min="0"
              max="10"
              step="0.1"
              value={pbrMin}
              onChange={(e) => setPbrMin(Number(e.target.value))}
              style={{ flex: 1 }}
            />
            <input
              type="range"
              min="0"
              max="10"
              step="0.1"
              value={pbrMax}
              onChange={(e) => setPbrMax(Number(e.target.value))}
              style={{ flex: 1 }}
            />
          </div>
        </div>

        {/* ROE 필터 */}
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>ROE 범위: {roeMin}% - {roeMax}%</label>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <input
              type="range"
              min="0"
              max="50"
              value={roeMin}
              onChange={(e) => setRoeMin(Number(e.target.value))}
              style={{ flex: 1 }}
            />
            <input
              type="range"
              min="0"
              max="50"
              value={roeMax}
              onChange={(e) => setRoeMax(Number(e.target.value))}
              style={{ flex: 1 }}
            />
          </div>
        </div>

        <button
          onClick={applyFilters}
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          🔍 필터 적용
        </button>
      </div>

      {/* 결과 표시 */}
      <div style={{ marginBottom: '30px' }}>
        <h3>📊 검색 결과 ({filtered.length}개 기업)</h3>
        
        {filtered.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: '12px', border: '1px solid #dee2e6', cursor: 'pointer' }}
                      onClick={() => handleSort('기업명')}>
                    기업명 {sortField === '기업명' && (sortOrder === 'asc' ? '↑' : '↓')}
                  </th>
                  <th style={{ padding: '12px', border: '1px solid #dee2e6', cursor: 'pointer' }}
                      onClick={() => handleSort('업종명')}>
                    업종명 {sortField === '업종명' && (sortOrder === 'asc' ? '↑' : '↓')}
                  </th>
                  <th style={{ padding: '12px', border: '1px solid #dee2e6', cursor: 'pointer' }}
                      onClick={() => handleSort('PER')}>
                    {formatMetricHeaders(industryMetrics, industryFilter).PER} {sortField === 'PER' && (sortOrder === 'asc' ? '↑' : '↓')}
                  </th>
                  <th style={{ padding: '12px', border: '1px solid #dee2e6', cursor: 'pointer' }}
                      onClick={() => handleSort('PBR')}>
                    {formatMetricHeaders(industryMetrics, industryFilter).PBR} {sortField === 'PBR' && (sortOrder === 'asc' ? '↑' : '↓')}
                  </th>
                  <th style={{ padding: '12px', border: '1px solid #dee2e6', cursor: 'pointer' }}
                      onClick={() => handleSort('ROE')}>
                    {formatMetricHeaders(industryMetrics, industryFilter).ROE} {sortField === 'ROE' && (sortOrder === 'asc' ? '↑' : '↓')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedData.map((item, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                    <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>{item.기업명}</td>
                    <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>{item.업종명}</td>
                    <td style={{ padding: '12px', border: '1px solid #dee2e6', textAlign: 'right' }}>
                      {getThreeYearAvg(item.PER)}
                    </td>
                    <td style={{ padding: '12px', border: '1px solid #dee2e6', textAlign: 'right' }}>
                      {getThreeYearAvg(item.PBR)}
                    </td>
                    <td style={{ padding: '12px', border: '1px solid #dee2e6', textAlign: 'right' }}>
                      {getThreeYearAvg(item.ROE)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>🔍 조건에 맞는 기업이 없습니다. 필터를 조정해보세요.</p>
        )}
      </div>

      {/* 차트 섹션 */}
      <div>
        <h3>📈 재무 지표 분포 차트</h3>
        <FinancialGraph data={filtered} />
      </div>
    </div>
  );
}

export default TreasureHunt;
