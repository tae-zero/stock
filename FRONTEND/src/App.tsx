import React, { useState } from 'react';
import Dashboard from './Dashboard';
import Sidebar from './Sidebar';
import GuidePopup from './GuidePopup';

interface TooltipPosition {
  x: number;
  y: number;
}

function App() {
    const [showGuide, setShowGuide] = useState<boolean>(false);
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

  return (
    <div className="app-layout">
      {/* ✅ 전체 콘텐츠: 사이드바 + 본문 + 배너 포함 */}
      <div style={{ display: 'flex' }}>
        
        {/* ✅ 사이드바: 왼쪽 고정 */}
        <div style={{ position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 99 }}>
          <Sidebar />
        </div>

        {/* ✅ 본문 콘텐츠 + 배너 */}
        <div style={{ marginLeft: '260px', flex: 1 }}>
          
          {/* ✅ 이 안에만 배너 표시 */}
          <header className="page-header-banner">
            <div className="inner">
              <div className="banner-texts">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <h1 style={{ display: 'inline-block' }}
                onMouseEnter={handleMouseEnter}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}>🎡</h1>
                <h1 style={{ display: 'inline-block' }}>주린이 놀이터</h1>
                <h1
                  style={{ display: 'inline-block' }}
                  onMouseEnter={handleMouseEnter}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                >
                  🎡
                </h1>
              </div>
                <h2>주린이를 위한 친절한 주식투자 대시보드</h2>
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
                      <img src="/투자는신중하게.jpg" alt="KOSPI 설명" style={{ width: '400px' }} />
                    </div>
                  )}
              </div>
              <button
                onClick={() => setShowGuide(true)}
                className="guide-button"
              >
                사이트 사용 가이드
              </button>
              <GuidePopup open={showGuide} onClose={() => setShowGuide(false)} />
            </div>
          </header>

          {/* ✅ 본문 */}
          <main className="dashboard-container" style={{ flex: 1, padding: '20px'  }}>
            <div className="content-wrapper">
              <Dashboard />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
