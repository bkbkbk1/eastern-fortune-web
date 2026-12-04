/**
 * NEXT_PUBLIC_ADSENSE_ID 에서 게시자 ID(pub-xxxxxxxxxxxxxxxx)를 꺼냅니다.
 * `ca-` 접두사가 붙어 있어도 정리하고, 형식이 맞지 않으면 빈 문자열을 돌려줍니다.
 * (승인 전에는 어떤 값도 렌더링하지 않도록 하기 위함입니다.)
 */
export function getAdsenseClient(): string {
  const raw = process.env.NEXT_PUBLIC_ADSENSE_ID?.trim() ?? '';
  const pubId = raw.replace(/^ca-/, '');
  return /^pub-\d{16}$/.test(pubId) ? pubId : '';
}

/** `<meta name="google-adsense-account">` 에 넣을 값 (없으면 undefined). */
export function adsenseMetaValue(): string | undefined {
  const client = getAdsenseClient();
  return client ? `ca-${client}` : undefined;
}
