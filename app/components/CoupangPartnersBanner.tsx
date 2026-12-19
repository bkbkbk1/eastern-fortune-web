'use client';

import { useEffect, useRef } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import {
  COUPANG_BANNER_HEIGHT,
  COUPANG_BANNER_ID,
  COUPANG_BANNER_TEMPLATE,
  COUPANG_BANNER_TRACKING_CODE,
  COUPANG_BANNER_WIDTH,
  COUPANG_PARTNERS_SCRIPT_SRC,
} from '@/lib/coupang';

type CoupangGConfig = {
  id: number;
  template: string;
  trackingCode: string;
  width: string;
  height: string;
  tsource?: string;
  container?: HTMLElement | string;
};

declare global {
  interface Window {
    PartnersCoupang?: {
      G: new (config: CoupangGConfig) => void;
    };
  }
}

let coupangScriptPromise: Promise<void> | null = null;

/**
 * 쿠팡 파트너스 g.js 는 한 번만 불러오면 되는 전역 스크립트입니다.
 * 페이지를 옮길 때마다 컴포넌트가 다시 마운트돼도 <script> 를 중복 삽입하지
 * 않도록 로딩 프로미스를 모듈 스코프에 캐시합니다.
 */
function loadCoupangPartnersScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.PartnersCoupang?.G) return Promise.resolve();
  if (coupangScriptPromise) return coupangScriptPromise;

  coupangScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = COUPANG_PARTNERS_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      coupangScriptPromise = null;
      script.remove();
      reject(new Error('Failed to load Coupang Partners g.js'));
    };
    document.head.appendChild(script);
  });

  return coupangScriptPromise;
}

type CoupangPartnersBannerProps = {
  className?: string;
};

/**
 * 쿠팡 파트너스 다이나믹 배너(추천 상품 캐러셀) + 공정위 대가성 문구.
 *
 * 노출 위치
 * - 홈(`/`): '운세 보러 가기' CTA 버튼 바로 아래(접속 직후 시선이 닿는 자리)
 * - 가이드(`/guide`…): 본문 하단
 * - `/fortune`·`/ziwei`: 결과가 실제로 출력된 화면의 섹션 중간과 결과 하단
 *   (생년월일 입력 화면에는 렌더링되지 않습니다.)
 *
 * g.js 의 `new PartnersCoupang.G(...)` 는 기본적으로 문서의 "마지막 <script>"
 * 앞에 iframe을 끼워 넣는데, Next.js 처럼 화면이 클라이언트에서 갈아 끼워지는
 * 구조에서는 위치를 장담할 수 없습니다. 그래서 g.js 가 받아 주는 `container`
 * 옵션으로 이 컴포넌트의 ref 를 직접 넘겨, 배너 iframe 이 항상 이 자리에
 * 붙도록 했습니다.
 */
export default function CoupangPartnersBanner({
  className = '',
}: CoupangPartnersBannerProps) {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    loadCoupangPartnersScript()
      .then(() => {
        const mount = containerRef.current;
        if (cancelled || !mount || !window.PartnersCoupang?.G) return;

        // 같은 자리에 다시 마운트되는 경우(개발 모드 StrictMode 등)를 대비해 정리합니다.
        mount.innerHTML = '';

        new window.PartnersCoupang.G({
          id: COUPANG_BANNER_ID,
          template: COUPANG_BANNER_TEMPLATE,
          trackingCode: COUPANG_BANNER_TRACKING_CODE,
          width: COUPANG_BANNER_WIDTH,
          height: String(COUPANG_BANNER_HEIGHT),
          tsource: '',
          container: mount,
        });
      })
      .catch((error) => {
        console.warn('[CoupangPartnersBanner] banner not loaded:', error);
      });

    return () => {
      cancelled = true;
      container.innerHTML = '';
    };
  }, []);

  const body = (
    <>
      {/* 쿠팡 파트너스 g.js 가 이 div 안에 <ins><iframe/></ins> 를 붙입니다. */}
      <div
        ref={containerRef}
        className="w-full overflow-hidden"
        data-coupang-banner-id={COUPANG_BANNER_ID}
      />
      <p className="mt-2 text-center text-[11px] leading-relaxed text-gray-400">
        {t.coupang.disclosure}
      </p>
    </>
  );

  return (
    <section aria-label="광고" className={`w-full ${className}`}>
      {body}
    </section>
  );
}
