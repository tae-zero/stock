import React, { useState, useEffect } from 'react';
import axios from 'axios';

const industryList = [
  "IT 서비스", "건설", "기계·장비", "기타금융", "기타제조", "금속",
  "농업, 임업 및 어업", "보험", "비금속", "섬유·의류", "식음료·담배",
  "오락·문화", "운송·창고", "운송장비·부품", "유통", "의료·정밀기기",
  "은행", "제약", "종이·목재", "증권", "전기·가스", "전기·전자",
  "통신", "화학", "부동산", "일반 서비스"
];

function Sidebar() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [companyList, setCompanyList] = useState<string[]>([]);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
    axios.get(`${apiUrl}/companies/names`)
      .then(res => setCompanyList(res.data))
      .catch(err => console.error("기업명 불러오기 실패:", err));
  }, []);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement> | React.MouseEvent<HTMLButtonElement>) => {
    if ('key' in e && e.key === 'Enter' || e.type === 'click') {
      const trimmed = searchTerm.trim();
      if (trimmed) {
        console.log(`검색: ${trimmed}`);
        setSearchTerm("");
        setSuggestions([]);
        if ('target' in e && e.target instanceof HTMLElement) {
          e.target.blur(); // <- 포커스 제거
        }
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.trim() === "") {
      setSuggestions([]);
    } else {
      const filtered = companyList.filter(name =>
        name.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 10));
    }
  };

  return (
    <aside className="sidebar" style={{ position: 'relative', borderRadius: '6px', }}>
      <div style={{ marginTop: '30px' }}>
        <h3>🔍 검색</h3>
        <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
          <input
            type="text"
            placeholder="종목명 검색"
            value={searchTerm}
            onChange={handleChange}
            onKeyDown={(e) => handleSearch(e)}
            style={{
              flex: 1,
              padding: '8px',
              boxSizing: 'border-box',
            }}
          />
          <button onClick={(e) => handleSearch(e)} style={{ padding: '8px 12px' }}>
            검색
          </button>
        </div>
        {suggestions.length > 0 && (
          <ul style={{
            listStyle: 'none',
            padding: '4px',
            marginTop: '4px',
            border: '1px solid #ccc',
            backgroundColor: 'white',
            maxHeight: '100px',
            overflowY: 'auto',
            position: 'absolute',
            zIndex: 1000,
            fontSize: '13px',
            width: 'calc(100% - 20px)'
          }}>
            {suggestions.map((item, idx) => (
              <li
                key={idx}
                onClick={() => {
                  console.log(`선택된 기업: ${item}`);
                  setSearchTerm("");
                  setSuggestions([]);
                }}
                style={{
                  padding: '4px 8px',
                  cursor: 'pointer',
                  borderBottom: '1px solid #eee'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f0f0f0';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                }}
              >
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div style={{ marginTop: '30px' }}>
        <h3>📊 메뉴</h3>
        <nav>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '8px' }}>
              <div 
                style={{ 
                  textDecoration: 'none', 
                  color: '#333',
                  fontWeight: 'normal',
                  cursor: 'pointer'
                }}
                onClick={() => console.log('대시보드 클릭')}
              >
                🏠 대시보드
              </div>
            </li>
            <li style={{ marginBottom: '8px' }}>
              <div 
                style={{ 
                  textDecoration: 'none', 
                  color: '#333',
                  fontWeight: 'normal',
                  cursor: 'pointer'
                }}
                onClick={() => console.log('보물찾기 클릭')}
              >
                🎯 보물찾기
              </div>
            </li>
          </ul>
        </nav>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h3>🏭 산업별 분석</h3>
        <nav>
          <ul style={{ listStyle: 'none', padding: 0, maxHeight: '300px', overflowY: 'auto' }}>
            {industryList.map((industry, index) => (
              <li key={index} style={{ marginBottom: '6px' }}>
                <div 
                  style={{ 
                    textDecoration: 'none', 
                    color: '#333',
                    fontWeight: 'normal',
                    fontSize: '13px',
                    cursor: 'pointer'
                  }}
                  onClick={() => console.log(`산업 선택: ${industry}`)}
                >
                  {industry}
                </div>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
