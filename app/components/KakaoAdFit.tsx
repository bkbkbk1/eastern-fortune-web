'use client';

import { useEffect, useRef } from 'react';
import { ADFIT_SCRIPT_SRC, ADFIT_UNIT_300x250 } from '@/lib/adfit';

declare global {
  interface Window {
    adfit?: { destroy?: (unit: string) => void };
  }
}

type KakaoAdFitProps = {
  /** 광고단위 ID (DAN-...) */
  unit?: string;
  /** 광고단위 가로 사이즈 */
  width?: number;
  /** 광고단위 세로 사이즈 */
  height?: number;
  className?: string;
};

/**
 * 카카오 애드핏 배너 광고.
 *
 * ba.min.js 는 로드되는 순간 문서 안의 `ins.kakao_ad_area` 를 한 번만 훑어
 * 광고를 채웁니다. 그래서 Next.js 처럼 화면이 클라이언트에서 갈아 끼워지는
 * 구조에서는 전역 <Script> 한 번으로는 두 번째 페이지부터 광고가 비어 버립니다.
 *
 * 여기서는 컴포넌트가 붙을 때마다
 *  - 광고 영역(ins)을 새로 만들고
 *  - 스크립트를 다시 붙여 그 영역을 찾게 하고
 * 떨어질 때는 adfit.destroy(unit) 로 광고를 정리한 뒤 스크립트를 뗍니다.
 * 같은 광고단위가 중복 초기화되지 않도록 destroy 를 먼저 부릅니다.
 */
export default function KakaoAdFit({
  unit = ADFIT_UNIT_300x250,
  width = 300,
  height = 250,
  className = '',
}: KakaoAdFitProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ins = document.createElement('ins');
    ins.className = 'kakao_ad_area';
    ins.style.display = 'none';
    ins.setAttribute('data-ad-unit', unit);
    ins.setAttribute('data-ad-width', String(width));
    ins.setAttribute('data-ad-height', String(height));
    container.appendChild(ins);

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.charset = 'utf-8';
    script.async = true;
    script.src = ADFIT_SCRIPT_SRC;
    document.body.appendChild(script);

    return () => {
      window.adfit?.destroy?.(unit);
      script.remove();
      ins.remove();
    };
  }, [unit, width, height]);

  return (
    <div
      className={`flex w-full max-w-full justify-center overflow-hidden ${className}`}
      data-adfit-unit={unit}
      aria-label="광고"
    >
      <div ref={containerRef} style={{ width: `${width}px`, maxWidth: '100%' }} />
    </div>
  );
}
