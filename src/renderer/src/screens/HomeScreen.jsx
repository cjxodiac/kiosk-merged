import { useKiosk } from '../context/KioskContext';
import { COLORS } from '../components/tokens';
import { FLAGS } from '../components/Flags';
import { useState } from 'react';

export function HomeScreen() {
  const { set모드, set화면, 언어, set언어, 안내, 접근성, 접근성업데이트 } = useKiosk();
  const [a11yOpen, setA11yOpen] = useState(false);
  const [배리어프리팝업, set배리어프리팝업] = useState(false);
  const [음성안내팝업, set음성안내팝업] = useState(false);
  const [음량, set음량] = useState(3);
  const [속도, set속도] = useState(1.0);

  const 배율맵 = { normal: 0.6, large: 0.8, xlarge: 1.0 };
  const 배율 = 배율맵[접근성.글씨크기] || 0.6;
  const 고대비 = 접근성.고대비;
  const 낮은화면 = 접근성.휠체어;

  const bg = 고대비 ? '#000000' : COLORS.white;
  const fg = 고대비 ? '#FFEB3B' : COLORS.black;
  const primaryColor = 고대비 ? '#FFEB3B' : COLORS.primary;
  const yellowColor = '#CDE000';
  const brownColor = '#3E2723';

  const t = {
    normal:        { ko: '일반주문',            en: 'Standard',              ja: '通常注文',               zh: '普通订单' },
    easy:          { ko: '배리어프리모드',       en: 'Easy',                  ja: 'かんたん',               zh: '简易订单' },
    barrierTitle:  { ko: '어떤 안내가 필요하세요?', en: 'What assistance do you need?', ja: 'どんなご案内が必要ですか？', zh: '您需要什么帮助？' },
    voiceGuide:    { ko: '음성 안내',            en: 'Voice Guide',           ja: '音声案内',               zh: '语音引导' },
    signGuide:     { ko: '수어 안내',            en: 'Sign Language',         ja: '手話案内',               zh: '手语引导' },
    volumeTitle:   { ko: '음량 조절',            en: 'Volume',                ja: '音量調整',               zh: '音量调节' },
    speedTitle:    { ko: '속도',                 en: 'Speed',                 ja: '速度',                   zh: '速度' },
    confirm:       { ko: '확인',                 en: 'Confirm',               ja: '確認',                   zh: '确认' },
    a11yTitle:     { ko: '♿ 접근성 설정',        en: '♿ Accessibility',       ja: '♿ アクセシビリティ設定', zh: '♿ 无障碍设置' },
    fontSize:      { ko: '글씨 크기',            en: 'Font Size',             ja: '文字サイズ',             zh: '字体大小' },
    screenMode:    { ko: '화면 모드',            en: 'Display Mode',          ja: '画面モード',             zh: '显示模式' },
    highContrast:  { ko: '🌓 고대비',            en: '🌓 High Contrast',      ja: '🌓 高コントラスト',      zh: '🌓 高对比度' },
    lowScreen:     { ko: '♿ 낮은 화면',          en: '♿ Low Screen',          ja: '♿ 低い画面',            zh: '♿ 低屏模式' },
  };

  const 일반시작 = () => {
    set모드('일반');
    접근성업데이트('자막', false);
    set화면('매장선택');
    안내('일반 주문을 시작합니다');
  };

  const 쉬운시작 = () => set배리어프리팝업(true);

  const 음성안내시작 = () => {
    set배리어프리팝업(false);
    set모드('쉬운');
    접근성업데이트('음성안내', true);
    접근성업데이트('자막', false);
    set화면('매장선택');
    setTimeout(() => 안내('음성 안내 배리어프리 모드입니다'), 300);
  };

  const 수어안내시작 = () => {
    set배리어프리팝업(false);
    set모드('쉬운');
    접근성업데이트('음성안내', false);
    접근성업데이트('자막', true);
    set화면('매장선택');
    setTimeout(() => 안내('수어 안내 배리어프리 모드입니다'), 300);
  };

  const 음성안내완료 = () => {
    set음성안내팝업(false);
    set화면('매장선택');
    setTimeout(() => 안내('음성 안내 배리어프리 모드입니다'), 300);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', background: 낮은화면 ? '#000000' : bg, color: fg, overflow: 'hidden', boxSizing: 'border-box' }}>

      {낮은화면 && <div style={{ flex: '0 0 50%', background: '#000000', width: '100%' }} />}

      <div style={{ flex: 낮은화면 ? '0 0 50%' : '1', height: 낮은화면 ? '50vh' : 'auto', display: 'flex', flexDirection: 'column', background: bg, width: '100%', overflow: 'hidden' }}>
        <div style={{ flex: '0 0 3%' }} />

        <div style={{ height: 낮은화면 ? '15vh' : '62%', flexShrink: 0, overflow: 'hidden' }}>
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <img src="/main_image.png" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1em', padding: '1em 0.6em', boxSizing: 'border-box', minHeight: 0 }}>
          <button onClick={일반시작} style={{ flex: 1, height: '100%', borderRadius: '25px', background: 고대비 ? '#000000' : COLORS.white, color: 고대비 ? primaryColor : COLORS.black, fontSize: `${2.2 * 배율}rem`, fontWeight: 'bold', border: `3px solid ${고대비 ? primaryColor : '#D1E000'}`, boxShadow: '0 4px 12px rgba(0,0,0,0.15)', cursor: 'pointer', padding: 0, lineHeight: 1.3, textAlign: 'center' }}>
            {t.normal[언어]}
          </button>
          <button onClick={쉬운시작} style={{ flex: 1, height: '100%', borderRadius: '25px', background: 고대비 ? primaryColor : '#D1E000', color: 고대비 ? '#000000' : COLORS.black, fontSize: `${2.2 * 배율}rem`, fontWeight: 'bold', border: `3px solid ${고대비 ? primaryColor : '#D1E000'}`, boxShadow: '0 4px 12px rgba(0,0,0,0.2)', cursor: 'pointer', padding: 0, lineHeight: 1.3, textAlign: 'center' }}>
            {언어 === 'ko' ? (
              <>배리어프리<br/>모드</>
            ) : (
              t.easy[언어]
            )}
          </button>
        </div>

        <div style={{ flex: '0 0 auto', background: 고대비 ? '#000000' : '#3D2418', borderTop: 고대비 ? `0.15em solid ${primaryColor}` : 'none', padding: '12px 0.8em', display: 'flex', alignItems: 'center', gap: '0.6em', minHeight: '90px' }}>
          <button onClick={() => setA11yOpen(true)} style={{ background: 'transparent', border: 'none', padding: '0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-label="접근성 설정">
            <img src="/disabled.png" alt="접근성" style={{ width: '100px', height: '100px', objectFit: 'contain' }} />
          </button>
          <div style={{ display: 'flex', gap: '0.25em', border: `0.12em solid ${고대비 ? primaryColor : COLORS.white}`, borderRadius: '0.45em', padding: '0.2em 0.3em', width: '323px', height: '66px', alignItems: 'center' }}>
            {Object.entries(FLAGS).map(([code, { Component, name }]) => (
              <button key={code} onClick={() => { set언어(code); 안내(name); }} style={{ padding: '0.15em 0.3em', borderRadius: '0.3em', background: 언어 === code ? (고대비 ? 'rgba(255,235,59,0.35)' : 'rgba(209,224,0,0.35)') : 'transparent', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', width: '69px', height: '46px' }} aria-label={name}>
                <Component size="100%" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 배리어프리 팝업 */}
      {배리어프리팝업 && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 낮은화면 ? 'flex-end' : 'center', justifyContent: 'center', zIndex: 2000, paddingBottom: 낮은화면 ? '20px' : '0' }}>
          <div style={{ background: '#FFF', borderRadius: '20px', padding: '40px 44px', boxShadow: '0 10px 40px rgba(0,0,0,0.3)', minWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '36px' }}>
              <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#000' }}>{t.barrierTitle[언어]}</span>
              <button onClick={() => set배리어프리팝업(false)} style={{ background: 'none', border: 'none', fontSize: '30px', cursor: 'pointer', color: '#666', lineHeight: 1 }}>✕</button>
            </div>
            <div style={{ display: 'flex', gap: '20px' }}>
              <button onClick={음성안내시작} style={{ flex: 1, padding: '36px 20px', background: '#F5F5F5', border: '2px solid #E0E0E0', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', cursor: 'pointer', fontSize: '22px', fontWeight: 'bold', color: '#000' }}>
                <span style={{ fontSize: '60px' }}>🔈</span>
                {t.voiceGuide[언어]}
              </button>
              <button onClick={수어안내시작} style={{ flex: 1, padding: '36px 20px', background: '#F5F5F5', border: '2px solid #E0E0E0', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', cursor: 'pointer', fontSize: '22px', fontWeight: 'bold', color: '#000' }}>
                <span style={{ fontSize: '60px' }}>🤟</span>
                {t.signGuide[언어]}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 음성안내 설정 팝업 */}
      {음성안내팝업 && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 낮은화면 ? 'flex-end' : 'center', justifyContent: 'center', paddingBottom: 낮은화면 ? '5vh' : '0' }}>
          <div style={{ width: '600px', maxWidth: '92vw', background: '#E9DFD9', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.18)', border: '1px solid #969696' }}>
            <div style={{ background: brownColor, height: '45px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: '0 16px' }}>
              <button onClick={() => set음성안내팝업(false)} style={{ background: 'transparent', border: 'none', color: '#FFF', fontSize: '32px', cursor: 'pointer', lineHeight: 1 }}>×</button>
            </div>
            <div style={{ padding: '30px 20px 20px', textAlign: 'center', color: '#000' }}>
              <h3 style={{ margin: '0 0 20px 0', fontSize: '26px', fontWeight: 'bold' }}>{t.volumeTitle[언어]}</h3>
              <div style={{ background: '#F5F5F5', borderRadius: '12px', padding: '20px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', height: '70px' }}>
                  <button onClick={() => set음량(Math.max(1, 음량 - 1))} style={{ width: '44px', height: '44px', borderRadius: '50%', background: brownColor, color: '#FFF', fontSize: '28px', fontWeight: 'bold', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px', height: '60px' }}>
                    {[1, 2, 3, 4, 5].map(level => (
                      <div key={level} style={{ width: '16px', height: `${24 + level * 7}px`, background: level <= 음량 ? yellowColor : '#DDDDDD', borderRadius: '8px', transition: 'background 0.2s ease' }} />
                    ))}
                  </div>
                  <button onClick={() => set음량(Math.min(5, 음량 + 1))} style={{ width: '44px', height: '44px', borderRadius: '50%', background: brownColor, color: '#FFF', fontSize: '28px', fontWeight: 'bold', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                </div>
              </div>
              <div style={{ background: '#F5F5F5', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', fontSize: '26px', fontWeight: 'bold' }}>{t.speedTitle[언어]}</h3>
                <div style={{ fontSize: '18px', color: '#666', marginBottom: '12px' }}>{속도.toFixed(1)}x</div>
                <input type="range" min="0.5" max="1.5" step="0.1" value={속도} onChange={e => set속도(parseFloat(e.target.value))} style={{ width: '100%', marginBottom: '16px' }} />
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  {[0.5, 1.0, 1.5].map(s => (
                    <button key={s} onClick={() => set속도(s)} style={{ padding: '8px 20px', borderRadius: '20px', background: 속도 === s ? brownColor : '#E0E0E0', color: 속도 === s ? '#FFF' : '#000', border: 'none', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>{s}x</button>
                  ))}
                </div>
              </div>
              <button onClick={음성안내완료} style={{ background: '#C0C0C0', color: '#000', border: 'none', padding: '16px 50px', borderRadius: '10px', fontSize: '22px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>{t.confirm[언어]}</button>
            </div>
          </div>
        </div>
      )}

      {a11yOpen && <A11yModal close={() => setA11yOpen(false)} 언어={언어} t={t} />}
    </div>
  );
}

function A11yModal({ close, 언어, t }) {
  const { 접근성, 접근성업데이트, 안내 } = useKiosk();
  const 고대비 = 접근성.고대비;
  const 낮은화면 = 접근성.휠체어;
  const bg = 고대비 ? '#000000' : COLORS.white;
  const fg = 고대비 ? '#FFEB3B' : COLORS.black;
  const primaryColor = 고대비 ? '#FFEB3B' : COLORS.primary;

  const 글씨버튼스타일 = (active) => ({
    width: '140px', height: '140px', minWidth: '140px', maxWidth: '140px', minHeight: '140px', maxHeight: '140px',
    flexShrink: 0, flexGrow: 0, borderRadius: '16px',
    border: `5px solid ${active ? (고대비 ? primaryColor : '#A8B400') : '#9CA3AF'}`,
    background: active ? primaryColor : bg,
    color: active && 고대비 ? '#000000' : fg,
    fontWeight: 'bold', cursor: 'pointer', padding: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box',
  });

  const 모드버튼스타일 = (active) => ({
    minWidth: '200px', height: '90px', padding: '0 24px', borderRadius: '16px',
    border: `5px solid ${active ? (고대비 ? primaryColor : '#A8B400') : '#9CA3AF'}`,
    background: active ? primaryColor : bg,
    color: active && 고대비 ? '#000000' : fg,
    fontSize: '28px', fontWeight: 'bold', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
  });

  return (
    <div onClick={close} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', justifyContent: 낮은화면 ? 'flex-end' : 'center', alignItems: 'center', paddingBottom: 낮은화면 ? '5vh' : '0', zIndex: 1000 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: bg, color: fg, padding: '40px', borderRadius: '24px', width: 'min(92vw, 720px)', boxShadow: '0 12px 40px rgba(0,0,0,0.4)', border: 고대비 ? `5px solid ${primaryColor}` : 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px', alignItems: 'center' }}>
          <h2 style={{ fontSize: '36px', fontWeight: 'bold', margin: 0 }}>{t.a11yTitle[언어]}</h2>
          <button onClick={close} style={{ fontSize: '36px', padding: '8px 16px', color: fg, cursor: 'pointer', background: 'transparent', border: 'none' }}>✕</button>
        </div>
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px', color: 고대비 ? primaryColor : '#374151' }}>{t.fontSize[언어]}</div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <button style={{ ...글씨버튼스타일(접근성.글씨크기 === 'normal'), fontSize: '24px' }} onClick={() => { 접근성업데이트('글씨크기', 'normal'); 안내('기본 글씨'); }}>가</button>
            <button style={{ ...글씨버튼스타일(접근성.글씨크기 === 'large'), fontSize: '32px' }} onClick={() => { 접근성업데이트('글씨크기', 'large'); 안내('큰 글씨'); }}>가</button>
            <button style={{ ...글씨버튼스타일(접근성.글씨크기 === 'xlarge'), fontSize: '40px' }} onClick={() => { 접근성업데이트('글씨크기', 'xlarge'); 안내('매우 큰 글씨'); }}>가</button>
          </div>
        </div>
        <div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px', color: 고대비 ? primaryColor : '#374151' }}>{t.screenMode[언어]}</div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <button style={모드버튼스타일(접근성.고대비)} onClick={() => { 접근성업데이트('고대비', !접근성.고대비); 안내('고대비 모드'); }}>{t.highContrast[언어]}</button>
            <button style={모드버튼스타일(접근성.휠체어)} onClick={() => { 접근성업데이트('휠체어', !접근성.휠체어); 안내('낮은 화면 모드'); }}>{t.lowScreen[언어]}</button>
          </div>
        </div>
      </div>
    </div>
  );
}