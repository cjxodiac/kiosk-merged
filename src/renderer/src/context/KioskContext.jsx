import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { categories as rawCategories } from '../data/categories';
import { menus as rawMenus } from '../data/menus';
import { optionGroups } from '../data/options';

const KioskContext = createContext();

const IDLE_TIMEOUT_MS = 5 * 60 * 1000;

function getAccessibilityList(접근성) {
  const opts = [];
  if (!접근성) return opts;
  if (접근성.휠체어) opts.push('휠체어');
  if (접근성.고대비) opts.push('고대비');
  if (접근성.음성안내) opts.push('음성안내');
  if (접근성.수어모드) opts.push('수어');
  if (접근성.자막) opts.push('자막');
  if (접근성.글씨크기 && 접근성.글씨크기 !== 'normal') opts.push(`글씨${접근성.글씨크기}`);
  return opts;
}

// 🔽 두 옵션 배열이 내부 데이터까지 완벽히 일치하는지 비교하는 헬퍼 함수
function areOptionsEqual(opt1, opt2) {
  if (!opt1 && !opt2) return true;
  if (!opt1 || !opt2) return false;
  if (opt1.length !== opt2.length) return false;

  // 옵션 데이터 구조에 맞춰 ID 배열로 정렬 후 비교
  const ids1 = opt1.map(o => o.id).sort();
  const ids2 = opt2.map(o => o.id).sort();
  return ids1.every((id, index) => id === ids2[index]);
}

export function KioskProvider({ children }) {
  const [모드, set모드] = useState('일반');
  const [언어, set언어] = useState('ko');
  const [화면, set화면] = useState('초기');
  const [매장구분, set매장구분] = useState(null);
  const [장바구니, set장바구니] = useState([]);
  const [주문결과, set주문결과] = useState(null);

  // 메뉴/카테고리 데이터
  const [categories] = useState(rawCategories);
  const [menus] = useState(rawMenus);
  const [menusLoaded, setMenusLoaded] = useState(true);

  // 다국어 처리 핵심 로직
  const getLocalizedName = useCallback((item) => {
    if (!item || !item.name) return '';
    return typeof item.name === 'object' ? (item.name[언어] || item.name.ko) : item.name;
  }, [언어]);

  const getLocalizedMenuName = useCallback((menu) => getLocalizedName(menu), [getLocalizedName]);
  const getLocalizedCategoryName = useCallback((cat) => getLocalizedName(cat), [getLocalizedName]);
  const getLocalizedOptionName = useCallback((opt) => getLocalizedName(opt), [getLocalizedName]);

  const refreshMenus = useCallback(async () => { /* DB 갱신 필요 시 구현 */ }, []);
  const getMenuById = useCallback((id) => menus.find(m => m.id === id), [menus]);
  const getMenusByCategoryId = useCallback((catId) => menus.filter(m => m.categoryId === catId), [menus]);

  const [접근성, set접근성] = useState({
    글씨크기: 'normal', 고대비: false, 휠체어: false,
    음성안내: false, 수어모드: false, 자막: false,
    음량: 1.0, 속도: 0.9,
  });

  const 마지막텍스트 = useRef('');
  const [현재자막, set현재자막] = useState('');
  const sessionIdRef = useRef(null);
  const clickCountRef = useRef(0);
  const idleTimerRef = useRef(null);
  const firstModeRef = useRef(true);
  const firstAccRef = useRef(true);

  const startNewSession = useCallback((mode = '일반', accessibility = {}) => {
    const newId = `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    sessionIdRef.current = newId;
    window.api?.analytics.startSession({ sessionId: newId, mode, accessibilityOptions: getAccessibilityList(accessibility), storeType: null });
  }, []);

  const endCurrentSession = useCallback((opts = {}) => {
    if (!sessionIdRef.current) return;
    window.api?.analytics.endSession({ sessionId: sessionIdRef.current, ...opts });
  }, []);

  const track = useCallback((type, screen, payload) => {
    if (!sessionIdRef.current) return;
    window.api?.analytics.trackEvent({ sessionId: sessionIdRef.current, type, screen: screen || null, payload: payload || {} });
  }, []);

  const 접근성업데이트 = useCallback((key, value) => { set접근성(prev => ({ ...prev, [key]: value })); }, []);
  
  const 안내 = useCallback((텍스트) => {
    마지막텍스트.current = 텍스트; set현재자막(텍스트);
    if (접근성.음성안내) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(텍스트);
      u.lang = 'ko-KR'; u.rate = 접근성.속도; u.volume = 접근성.음량;
      window.speechSynthesis.speak(u);
    }
    setTimeout(() => set현재자막(prev => prev === 텍스트 ? '' : prev), 5000);
  }, [접근성.음성안내, 접근성.속도, 접근성.음량]);

  const 다시듣기 = () => { if (마지막텍스트.current) 안내(마지막텍스트.current); };
  const 음성중지 = () => { window.speechSynthesis.cancel(); set현재자막(''); };

  // 🔽 [여기 대대적으로 전면 수정됨] 중복 메뉴 장바구니 수량 합산 로직
  const 장바구니추가 = (item) => {
    set장바구니(p => {
      // 1. 현재 장바구니에서 메뉴 id와 선택한 옵션들이 완벽하게 일치하는 기존 아이템을 찾습니다.
      const existingItemIndex = p.findIndex(cartItem => 
        cartItem.id === item.id && areOptionsEqual(cartItem.options, item.options)
      );

      if (existingItemIndex > -1) {
        // 2. 이미 같은 메뉴와 옵션이 존재한다면, 해당 아이템의 수량(qty)만 누적해 줍니다.
        const newCart = [...p];
        const currentQty = newCart[existingItemIndex].qty || 1;
        const addQty = item.qty || 1;
        newCart[existingItemIndex] = {
          ...newCart[existingItemIndex],
          qty: currentQty + addQty
        };
        return newCart;
      } else {
        // 3. 완전히 새로운 메뉴나 다른 옵션 조합이라면 새로 추가해 줍니다.
        return [...p, { ...item, qty: item.qty || 1, uid: Date.now() }];
      }
    });
    
    track('cart_add', 화면, item);
  };

  const 장바구니수정 = (uid, qty) => { if (qty <= 0) set장바구니(p => p.filter(i => i.uid !== uid)); else set장바구니(p => p.map(i => i.uid === uid ? { ...i, qty } : i)); };
  const 장바구니제거 = (uid) => set장바구니(p => p.filter(i => i.uid !== uid));
  const 장바구니초기화 = () => set장바구니([]);

  const 처음으로 = useCallback(() => {
    endCurrentSession({ completed: 화면 === '완료', abandonedAtScreen: 화면 === '완료' ? null : 화면 });
    set화면('초기'); set매장구분(null); set모드('일반');
    장바구니초기화(); set주문결과(null); 음성중지();
    startNewSession('일반', {});
  }, [화면, endCurrentSession, startNewSession]);

  useEffect(() => { startNewSession(모드, 접근성); return () => endCurrentSession({ completed: false }); }, []);

  return (
    <KioskContext.Provider value={{
      모드, set모드, 언어, set언어, 화면, set화면, 
      매장구분, set매장구분, 장바구니, 장바구니추가, 장바구니수정, 장바구니제거, 장바구니초기화,
      접근성, 접근성업데이트, 안내, 다시듣기, 음성중지, 현재자막, 처음으로, 
      sessionIdRef, track, 주문결과, set주문결과,
      categories, menus, menusLoaded, refreshMenus, 
      getMenuById, getMenusByCategoryId,
      getLocalizedMenuName, getLocalizedCategoryName, getLocalizedOptionName,
      optionGroups,
    }}>
      {children}
    </KioskContext.Provider>
  );
}

export const useKiosk = () => useContext(KioskContext);