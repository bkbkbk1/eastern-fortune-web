'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import LanguageToggle from '../components/LanguageToggle';
import ShareButton from '../components/ShareButton';
import PageInfoSections from '../components/PageInfoSections';
import KakaoAdFit from '../components/KakaoAdFit';
import CoupangPartnersBanner from '../components/CoupangPartnersBanner';
import { isInNativeApp, requestPayment, type PaymentToken } from '@/lib/solana-bridge';

export default function FortunePage() {
  const { t, language } = useLanguage();

  const [step, setStep] = useState<number>(1);
  const [birthDate, setBirthDate] = useState('');
  const [birthHour, setBirthHour] = useState('12');
  const [birthMinute, setBirthMinute] = useState('00');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [paid, setPaid] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [selectedToken, setSelectedToken] = useState<PaymentToken | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isNative, setIsNative] = useState(false);

  useEffect(() => {
    setIsNative(isInNativeApp());
  }, []);

  // Loading messages animation
  useEffect(() => {
    if (!loading) return;

    const messages = t.fortune.loadingMessages;
    let currentIndex = 0;
    setLoadingMessage(messages[0]);

    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % messages.length;
      setLoadingMessage(messages[currentIndex]);
    }, 2000);

    return () => clearInterval(interval);
  }, [loading, t]);

  const handleCalculate = async () => {
    if (!birthDate || birthDate.length !== 8) {
      alert(t.fortune.errors.birthDateInvalid);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/calculate-fortune', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          birthDate,
          birthHour: parseInt(birthHour),
          birthMinute: parseInt(birthMinute),
          gender,
          language
        })
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        alert(`${t.fortune.errors.apiError}${data.error || data.details || 'Unknown error'}`);
        return;
      }

      // Always show free preview first (step 4)
      setResult(data);
      setStep(4);
    } catch (error) {
      console.error('Error:', error);
      alert(t.fortune.errors.calculationError + (error instanceof Error ? error.message : ''));
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (token: PaymentToken) => {
    setSelectedToken(token);
    setPaymentError(null);

    try {
      const res = await requestPayment(token);
      if (res.success) {
        setPaid(true);
        setStep(5);
      } else {
        setPaymentError(res.error || t.fortune.errors.paymentFailed);
      }
    } catch (error) {
      setPaymentError(t.fortune.errors.paymentFailed);
    } finally {
      setSelectedToken(null);
    }
  };

  const tokenOptions: { token: PaymentToken; label: string; amount: string; desc?: string }[] = [
    { token: 'SOL', label: 'SOL', amount: '0.005 SOL' },
    { token: 'USDC', label: 'USDC', amount: '1.00 USDC' },
    { token: 'SKR', label: 'Seeker', amount: '15 SKR' },
    { token: 'POOP', label: '💩 POOP', amount: '1000 POOP', desc: 'Poop Dodge Token' },
  ];

  const resetAll = () => {
    setStep(1);
    setBirthDate('');
    setBirthHour('12');
    setBirthMinute('00');
    setResult(null);
    setPaid(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-indigo-700 px-2 py-6 sm:px-4 sm:py-10">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 sm:gap-6">
      {/* Loading Screen */}
      {loading && (
        <div className="w-full bg-white rounded-2xl sm:rounded-3xl shadow-2xl px-4 py-6 sm:p-8 md:p-12 overflow-x-hidden">
          <LanguageToggle className="mb-4" />
          <div className="text-center">
            <div className="mb-8">
              <div className="inline-block animate-spin rounded-full h-24 w-24 border-8 border-purple-200 border-t-purple-600 mb-6"></div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 leading-tight text-balance">
              {t.fortune.loading.title}
            </h2>

            <div className="bg-gradient-to-r from-purple-100 to-indigo-100 rounded-2xl p-4 sm:p-6 mb-6">
              <p className="text-base sm:text-xl text-purple-700 font-semibold mb-4 animate-pulse leading-relaxed text-balance">
                {loadingMessage}
              </p>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-3 rounded-full animate-pulse"
                     style={{width: '100%', animation: 'pulse 1.5s ease-in-out infinite'}}></div>
              </div>
            </div>

            <div className="space-y-3 text-left bg-purple-50 rounded-xl p-4 sm:p-6">
              {t.fortune.loading.features.map((feature: string, i: number) => (
                <p key={i} className="text-sm text-gray-600 flex items-center gap-2">
                  <span className="text-green-500 text-lg">✓</span>
                  <span>{feature}</span>
                </p>
              ))}
            </div>

            <p className="text-gray-500 text-sm mt-6">
              {t.fortune.loading.time}
            </p>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!loading && (
      <div className="w-full bg-white rounded-2xl sm:rounded-3xl shadow-2xl px-4 py-6 sm:p-8 md:p-12 overflow-x-hidden">
        <LanguageToggle className="mb-4" />
        {/* Step 1: Birth Date */}
        {step === 1 && (
          <div className="text-center">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-gray-800 mb-3 sm:mb-4 leading-tight tracking-tight text-balance">{t.fortune.title}</h1>
            <p className="text-base sm:text-xl leading-relaxed text-gray-600 mb-3 text-balance">{t.fortune.subtitle}</p>
            <p className="mb-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              <a href="/ziwei" className="text-sm text-violet-600 hover:text-violet-800 underline underline-offset-2 transition-colors">
                {t.fortune.ziweiLink}
              </a>
              <span aria-hidden="true" className="text-gray-300">|</span>
              <a href="/guide" className="text-sm text-emerald-700 hover:text-emerald-900 underline underline-offset-2 transition-colors">
                📚 {t.footer.guide}
              </a>
            </p>

            <div className="max-w-md mx-auto mb-8">
              <label className="block text-left text-gray-700 font-medium mb-2">
                {t.fortune.birthDate.label}
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value.replace(/\D/g, '').slice(0, 8))}
                placeholder={t.fortune.birthDate.placeholder}
                className="w-full px-4 sm:px-6 py-4 text-lg sm:text-xl text-center text-gray-900 placeholder:text-gray-400 border-2 border-purple-300 rounded-2xl focus:outline-none focus:border-purple-600 font-semibold"
                maxLength={8}
              />
              <p className="text-sm text-gray-500 mt-2">{t.fortune.birthDate.helper}</p>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={birthDate.length !== 8}
              className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold px-8 sm:px-12 py-4 rounded-full hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t.fortune.buttons.next}
            </button>
          </div>
        )}

        {/* Step 2: Birth Time */}
        {step === 2 && (
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 leading-tight text-balance">{t.fortune.birthTime.title}</h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-gray-600 mb-6 sm:mb-8">{t.fortune.birthTime.subtitle}</p>

            <div className="max-w-md mx-auto mb-8">
              <label className="block text-left text-gray-700 font-medium mb-3">
                {t.fortune.birthTime.label}
              </label>

              <div className="flex gap-4 items-center justify-center">
                <div className="flex-1">
                  <select
                    value={birthHour}
                    onChange={(e) => setBirthHour(e.target.value)}
                    className="w-full px-4 py-4 text-xl border-2 border-purple-300 rounded-2xl focus:outline-none focus:border-purple-600 bg-white"
                  >
                    {Array.from({ length: 24 }, (_, i) => (
                      <option key={i} value={i.toString()}>
                        {i.toString().padStart(2, '0')} {t.fortune.birthTime.hour}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <select
                    value={birthMinute}
                    onChange={(e) => setBirthMinute(e.target.value)}
                    className="w-full px-4 py-4 text-xl border-2 border-purple-300 rounded-2xl focus:outline-none focus:border-purple-600 bg-white"
                  >
                    {Array.from({ length: 60 }, (_, i) => (
                      <option key={i} value={i.toString()}>
                        {i.toString().padStart(2, '0')} {t.fortune.birthTime.minute}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-sm text-gray-500 mt-3">
                {t.fortune.birthTime.helper}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 sm:gap-4 justify-center">
              <button
                onClick={() => setStep(1)}
                className="px-6 sm:px-8 py-3 border-2 border-gray-300 rounded-full hover:border-purple-400 transition-all"
              >
                {t.fortune.buttons.prev}
              </button>
              <button
                onClick={() => setStep(3)}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold px-8 sm:px-12 py-3 rounded-full hover:shadow-lg transition-all"
              >
                {t.fortune.buttons.next}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Gender Selection */}
        {step === 3 && (
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 leading-tight text-balance">{t.fortune.gender.title}</h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-gray-600 mb-6 sm:mb-8">{t.fortune.gender.subtitle}</p>

            <div className="grid grid-cols-2 gap-4 mb-8 max-w-md mx-auto">
              <button
                onClick={() => setGender('male')}
                className={`p-4 sm:p-8 rounded-2xl border-2 transition-all ${
                  gender === 'male'
                    ? 'border-purple-600 bg-purple-50'
                    : 'border-gray-300 hover:border-purple-400'
                }`}
              >
                <div className="text-5xl mb-2">👨</div>
                <div className="text-xl font-semibold">{t.fortune.gender.male}</div>
              </button>

              <button
                onClick={() => setGender('female')}
                className={`p-4 sm:p-8 rounded-2xl border-2 transition-all ${
                  gender === 'female'
                    ? 'border-purple-600 bg-purple-50'
                    : 'border-gray-300 hover:border-purple-400'
                }`}
              >
                <div className="text-5xl mb-2">👩</div>
                <div className="text-xl font-semibold">{t.fortune.gender.female}</div>
              </button>
            </div>

            <div className="flex flex-wrap gap-3 sm:gap-4 justify-center">
              <button
                onClick={() => setStep(2)}
                className="px-6 sm:px-8 py-3 border-2 border-gray-300 rounded-full hover:border-purple-400 transition-all"
              >
                {t.fortune.buttons.prev}
              </button>
              <button
                onClick={handleCalculate}
                disabled={loading}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold px-8 sm:px-12 py-3 rounded-full hover:shadow-lg transition-all disabled:opacity-50"
              >
                {loading ? t.fortune.buttons.calculating : t.fortune.buttons.calculate}
              </button>
            </div>
          </div>
        )}

        {/* 카카오 애드핏: 입력 단계(버튼 바로 아래) — 결과 화면에서는 하단으로 이동해 1개만 마운트 */}
        {step <= 3 && <KakaoAdFit className="mt-6 overflow-hidden" />}

        {/* Step 4: Free Preview + Payment */}
        {step === 4 && result && !paid && (
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 text-center leading-tight text-balance">{t.fortune.preview.title}</h2>

            {/* Four Pillars - FREE */}
            <div className="bg-gradient-to-r from-purple-100 to-indigo-100 rounded-2xl p-4 sm:p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">{t.fortune.result.pillarsTitle}</h3>
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">{t.fortune.result.year}</div>
                  <div className="text-xl sm:text-2xl font-bold text-purple-700">{result.pillars.year}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">{t.fortune.result.month}</div>
                  <div className="text-xl sm:text-2xl font-bold text-purple-700">{result.pillars.month}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">{t.fortune.result.day}</div>
                  <div className="text-xl sm:text-2xl font-bold text-purple-700">{result.pillars.day}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">{t.fortune.result.hour}</div>
                  <div className="text-xl sm:text-2xl font-bold text-purple-700">{result.pillars.hour}</div>
                </div>
              </div>
            </div>

            {/* Overall Fortune - FREE (full) */}
            <div className="bg-white border-2 border-purple-200 rounded-xl p-4 sm:p-5 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">✨</span>
                <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.overall}</h4>
              </div>
              <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.overall}</p>
            </div>

            {/* 쿠팡 파트너스 배너: 핵심 분석과 세부 운세 사이 (결과가 나온 화면에만) */}
            <div className="my-6">
              <CoupangPartnersBanner />
            </div>

            {/* Teaser sections - show first 2 lines each */}
            {[
              { emoji: '💼', key: 'workplace' as const, title: t.fortune.result.sections.workplace, border: 'border-blue-200' },
              { emoji: '💰', key: 'wealth' as const, title: t.fortune.result.sections.wealth, border: 'border-yellow-200' },
              { emoji: '💕', key: 'love' as const, title: t.fortune.result.sections.love, border: 'border-red-200' },
            ].map(({ emoji, key, title, border }) => (
              <div key={key} className={`bg-white border-2 ${border} rounded-xl p-4 sm:p-5 mb-3 relative`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{emoji}</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{title}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line line-clamp-2">{result.fortune[key]}</p>
                <div className="mt-2 bg-gradient-to-t from-white via-white/80 to-transparent h-6 -mt-4 relative z-10"></div>
                <p className="text-purple-600 text-sm font-medium">
                  {isNative ? t.fortune.preview.readMore : t.fortune.preview.webReadMore}
                </p>
              </div>
            ))}

            {/* Lucky Items - FREE */}
            <div className="bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl p-4 sm:p-5 mb-4">
              <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">{t.fortune.result.sections.luckyItems}</h3>
              <div className="grid grid-cols-3 gap-2 sm:gap-4">
                <div className="text-center">
                  <div className="text-3xl mb-2">🎨</div>
                  <h4 className="font-semibold mb-1">{t.fortune.result.sections.luckyColor}</h4>
                  {result.fortune.luckyColors?.map((color: string, i: number) => (
                    <p key={i} className="text-sm text-gray-700">{color}</p>
                  ))}
                </div>
                <div className="text-center">
                  <div className="text-3xl mb-2">🔢</div>
                  <h4 className="font-semibold mb-1">{t.fortune.result.sections.luckyNumber}</h4>
                  {result.fortune.luckyNumbers?.map((num: string, i: number) => (
                    <p key={i} className="text-sm text-gray-700">{num}</p>
                  ))}
                </div>
                <div className="text-center">
                  <div className="text-3xl mb-2">🧭</div>
                  <h4 className="font-semibold mb-1">{t.fortune.result.sections.luckyDirection}</h4>
                  {result.fortune.luckyDirections?.map((dir: string, i: number) => (
                    <p key={i} className="text-sm text-gray-700">{dir}</p>
                  ))}
                </div>
              </div>
            </div>

            {/* Blurred preview of remaining sections */}
            <div className="relative mb-6">
              <div className="blur-sm pointer-events-none space-y-3">
                {[
                  { emoji: '💚', title: t.fortune.result.sections.health },
                  { emoji: '🔄', title: t.fortune.result.sections.jobChange },
                  { emoji: '📈', title: t.fortune.result.sections.investment },
                  { emoji: '🚀', title: t.fortune.result.sections.startup },
                  { emoji: '💑', title: t.fortune.result.sections.marriage },
                  { emoji: '📚', title: t.fortune.result.sections.academic },
                ].map(({ emoji, title }, i) => (
                  <div key={i} className="bg-white border-2 border-gray-200 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">{emoji}</span>
                      <span className="text-sm font-semibold text-gray-500">{title}</span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                      <div className="h-3 bg-gray-200 rounded w-4/5"></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg text-center">
                  <div className="text-4xl mb-2">🔒</div>
                  <p className="text-lg font-bold text-gray-800">{isNative ? t.fortune.preview.locked : t.fortune.preview.webLocked}</p>
                  <p className="text-sm text-gray-600">{isNative ? t.fortune.preview.lockedDesc : t.fortune.preview.webLockedDesc}</p>
                </div>
              </div>
            </div>

            {/* Payment Section */}
            {isNative ? (
              <div>
                <p className="text-center text-sm font-medium text-gray-700 mb-4">{t.fortune.payment.selectToken}</p>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  {tokenOptions.map(({ token, label, amount, desc }) => (
                    <button
                      key={token}
                      onClick={() => handlePayment(token)}
                      disabled={selectedToken !== null}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        selectedToken === token
                          ? 'border-purple-600 bg-purple-50'
                          : 'border-gray-200 hover:border-purple-400'
                      } disabled:opacity-50`}
                    >
                      <div className="font-bold text-gray-800">{label}</div>
                      <div className="text-sm text-gray-600">{amount}</div>
                      {desc && <div className="text-xs text-amber-600 mt-1">{desc}</div>}
                      {selectedToken === token && (
                        <div className="text-xs text-purple-600 mt-1">{t.fortune.payment.processing}</div>
                      )}
                    </button>
                  ))}
                </div>

                {paymentError && (
                  <div className="text-sm text-red-600 mb-4 p-3 bg-red-50 rounded-lg">
                    {paymentError}
                  </div>
                )}

                <p className="text-center text-xs text-gray-500 mb-4">{t.fortune.payment.priceNote}</p>

                {/* Poop Dodge Promo Banner */}
                <a href="https://poop-dodge-game.vercel.app" target="_blank" rel="noopener noreferrer"
                  className="block bg-gradient-to-r from-amber-100 to-yellow-100 border-2 border-amber-300 rounded-xl p-4 mb-4 hover:shadow-md transition-all">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">💩</span>
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 text-sm">{language === 'ko' ? 'Poop Dodge 게임으로 POOP 토큰을 모으세요!' : 'Earn POOP tokens playing Poop Dodge!'}</p>
                      <p className="text-xs text-gray-600">{language === 'ko' ? '무료 아케이드 게임 → 토큰 획득 → 운세 결제' : 'Free arcade game → Earn tokens → Pay for fortune'}</p>
                    </div>
                    <span className="text-lg">→</span>
                  </div>
                </a>
              </div>
            ) : (
              <div className="text-center mb-4">
                <p className="text-sm text-gray-500 mb-3">{t.fortune.preview.webFree}</p>
                <button
                  onClick={() => { setPaid(true); setStep(5); }}
                  className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-lg py-4 rounded-full hover:shadow-2xl transition-all"
                >
                  {t.fortune.preview.viewFull}
                </button>
                <ShareButton className="w-full mt-3" label={t.fortune.share.shareResult} />
              </div>
            )}

            {/* 쿠팡 파트너스 배너: 결과 하단 (결과가 나온 화면에만) */}
            <div className="my-6">
              <CoupangPartnersBanner />
            </div>

            <button
              onClick={resetAll}
              className="w-full mt-2 text-gray-500 hover:text-gray-700 transition-all text-sm"
            >
              ← {t.fortune.buttons.retry}
            </button>
          </div>
        )}

        {/* Step 5: Full Results */}
        {step === 5 && result && paid && (
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 text-center leading-tight text-balance">{t.fortune.result.title}</h2>

            {/* Four Pillars */}
            <div className="bg-gradient-to-r from-purple-100 to-indigo-100 rounded-2xl p-4 sm:p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">{t.fortune.result.pillarsTitle}</h3>
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">{t.fortune.result.year}</div>
                  <div className="text-xl sm:text-2xl font-bold text-purple-700">{result.pillars.year}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">{t.fortune.result.month}</div>
                  <div className="text-xl sm:text-2xl font-bold text-purple-700">{result.pillars.month}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">{t.fortune.result.day}</div>
                  <div className="text-xl sm:text-2xl font-bold text-purple-700">{result.pillars.day}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">{t.fortune.result.hour}</div>
                  <div className="text-xl sm:text-2xl font-bold text-purple-700">{result.pillars.hour}</div>
                </div>
              </div>
            </div>

            {/* All fortune sections */}
            <div className="space-y-4 mb-8">
              <div className="bg-white border-2 border-purple-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">✨</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.overall}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.overall}</p>
              </div>

              {/* 쿠팡 파트너스 배너: 종합운과 세부 운세 사이 */}
              <CoupangPartnersBanner />

              <div className="bg-white border-2 border-blue-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">💼</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.employment}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.employment}</p>
              </div>

              <div className="bg-white border-2 border-blue-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🏢</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.workplace}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.workplace}</p>
              </div>

              <div className="bg-white border-2 border-blue-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🔄</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.jobChange}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.jobChange}</p>
              </div>

              <div className="bg-white border-2 border-pink-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">👥</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.relationships}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.relationships}</p>
              </div>

              <div className="bg-white border-2 border-green-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">💚</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.health}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.health}</p>
              </div>

              <div className="bg-white border-2 border-red-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">💕</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.love}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.love}</p>
              </div>

              <div className="bg-white border-2 border-red-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">💑</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.marriage}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.marriage}</p>
              </div>

              <div className="bg-white border-2 border-yellow-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">💰</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.wealth}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.wealth}</p>
              </div>

              <div className="bg-white border-2 border-yellow-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">📈</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.investment}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.investment}</p>
              </div>

              <div className="bg-white border-2 border-orange-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🚀</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.startup}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.startup}</p>
              </div>

              <div className="bg-white border-2 border-orange-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">📊</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.business}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.business}</p>
              </div>

              <div className="bg-white border-2 border-purple-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🛍️</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.consumption}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.consumption}</p>
              </div>

              <div className="bg-white border-2 border-blue-200 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">📚</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.academic}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{result.fortune.academic}</p>
              </div>

              {/* Lucky Items */}
              <div className="bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl p-4 sm:p-5">
                <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">{t.fortune.result.sections.luckyItems}</h3>
                <div className="grid grid-cols-3 gap-2 sm:gap-4">
                  <div className="text-center">
                    <div className="text-3xl mb-2">🎨</div>
                    <h4 className="font-semibold mb-1">{t.fortune.result.sections.luckyColor}</h4>
                    {result.fortune.luckyColors?.map((color: string, i: number) => (
                      <p key={i} className="text-sm text-gray-700">{color}</p>
                    ))}
                  </div>
                  <div className="text-center">
                    <div className="text-3xl mb-2">🔢</div>
                    <h4 className="font-semibold mb-1">{t.fortune.result.sections.luckyNumber}</h4>
                    {result.fortune.luckyNumbers?.map((num: string, i: number) => (
                      <p key={i} className="text-sm text-gray-700">{num}</p>
                    ))}
                  </div>
                  <div className="text-center">
                    <div className="text-3xl mb-2">🧭</div>
                    <h4 className="font-semibold mb-1">{t.fortune.result.sections.luckyDirection}</h4>
                    {result.fortune.luckyDirections?.map((dir: string, i: number) => (
                      <p key={i} className="text-sm text-gray-700">{dir}</p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Fortune Flow */}
              <div className="bg-white border-2 border-purple-200 rounded-xl p-4 sm:p-5">
                <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">{t.fortune.result.sections.fortuneFlow}</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-green-50 rounded-lg p-4">
                    <h4 className="font-bold text-green-700 mb-2">{t.fortune.result.sections.goodHabits}</h4>
                    <ul className="text-sm space-y-1 text-gray-700">
                      {result.fortune.goodHabits?.map((habit: string, i: number) => (
                        <li key={i}>• {habit}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-red-50 rounded-lg p-4">
                    <h4 className="font-bold text-red-700 mb-2">{t.fortune.result.sections.badHabits}</h4>
                    <ul className="text-sm space-y-1 text-gray-700">
                      {result.fortune.badHabits?.map((habit: string, i: number) => (
                        <li key={i}>• {habit}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Final Advice */}
              <div className="bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-300 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">💡</span>
                  <h4 className="text-base sm:text-lg font-semibold text-gray-800">{t.fortune.result.sections.advice}</h4>
                </div>
                <p className="text-[15px] sm:text-base text-gray-700 font-medium leading-relaxed whitespace-pre-line">{result.fortune.advice}</p>
              </div>

              {/* 쿠팡 파트너스 배너: 결과 하단 */}
              <CoupangPartnersBanner />
            </div>

            <ShareButton className="w-full mb-3" label={t.fortune.share.shareResult} />
            <button
              onClick={resetAll}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold py-4 rounded-full hover:shadow-lg transition-all"
            >
              {t.fortune.buttons.retry}
            </button>
          </div>
        )}
      </div>
      )}

      {!loading && <PageInfoSections variant="fortune" />}
      {!loading && step >= 4 && <KakaoAdFit />}
      </div>
    </div>
  );
}
