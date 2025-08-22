import React from 'react';

interface GuidePopupProps {
  open: boolean;
  onClose: () => void;
}

function GuidePopup({ open, onClose }: GuidePopupProps) {
  if (!open) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        maxWidth: '500px',
        maxHeight: '80vh',
        overflow: 'auto'
      }}>
        <h2>📚 사이트 사용 가이드</h2>
        <div style={{ marginBottom: '20px' }}>
          <h3>🔍 기업 검색</h3>
          <p>왼쪽 사이드바에서 기업명을 입력하여 검색할 수 있습니다.</p>
          
          <h3>📊 대시보드</h3>
          <p>메인 페이지에서 KOSPI 차트와 최신 뉴스를 확인할 수 있습니다.</p>
          
          <h3>🏭 산업별 분석</h3>
          <p>사이드바에서 산업을 선택하여 해당 산업의 분석 정보를 볼 수 있습니다.</p>
          
          <h3>🎯 보물찾기</h3>
          <p>투자 가치가 있는 기업들을 찾아볼 수 있습니다.</p>
        </div>
        
        <button 
          onClick={onClose}
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          닫기
        </button>
      </div>
    </div>
  );
}

export default GuidePopup;
