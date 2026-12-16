import React, { useState } from 'react';
import { CheckCircle2, MessageSquare, QrCode, Radio, Send, Smartphone } from 'lucide-react';
import type { TranslationBundle } from '../data/i18n';
import { CITY_PROFILES } from '../data/seedData';
import type { PilotConfig, PilotKpis, SmsMessage } from '../types/ring';
import { generateSmsReply, rankShops } from '../utils/merit';

interface QrSmsSimulatorProps {
  config: PilotConfig;
  kpis: PilotKpis;
  onSimulateScan: () => Promise<void>;
  onSendSms: (message: string) => Promise<string>;
  t: TranslationBundle;
  accentClasses: {
    bg: string;
    bgSoft: string;
    text: string;
    border: string;
  };
}

export const QrSmsSimulator: React.FC<QrSmsSimulatorProps> = ({
  config,
  kpis,
  onSimulateScan,
  onSendSms,
  t,
  accentClasses,
}) => {
  const [entryMode, setEntryMode] = useState<'standee' | 'hub'>('hub');
  const [hubCityId, setHubCityId] = useState<string>('Peshawar');
  const [scanSuccess, setScanSuccess] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [smsInput, setSmsInput] = useState('');
  const [sendingSms, setSendingSms] = useState(false);
  const [messages, setMessages] = useState<SmsMessage[]>([
    {
      id: 'sms-welcome',
      direction: 'inbound',
      text: generateSmsReply('BAZAAR LAHORE FABRICS', config.shops, config.categories, config.weights, config.marketName),
      timestamp: '09:30',
    },
  ]);

  const ranked = rankShops(config.shops, config.weights);
  const activeHubCity = CITY_PROFILES.find((c) => c.id === hubCityId) ?? CITY_PROFILES[0];
  const topCityShop =
    ranked.find((s) => s.city === activeHubCity.id) ?? ranked[0];

  const handleScanClick = async () => {
    setScanning(true);
    await onSimulateScan();
    setScanning(false);
    setScanSuccess(true);
    setTimeout(() => setScanSuccess(false), 3000);
  };

  const submitSmsText = async (raw: string) => {
    const text = raw.trim();
    if (!text || sendingSms) return;
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const outMsg: SmsMessage = {
      id: `out-${Date.now()}`,
      direction: 'outbound',
      text,
      timestamp: nowLabel,
    };
    setMessages((prev) => [...prev, outMsg]);
    setSmsInput('');
    setSendingSms(true);
    const reply = await onSendSms(text);
    setSendingSms(false);
    const inMsg: SmsMessage = {
      id: `in-${Date.now() + 1}`,
      direction: 'inbound',
      text: reply,
      timestamp: nowLabel,
    };
    setMessages((prev) => [...prev, inMsg]);
  };

  const handleSmsForm = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitSmsText(smsInput);
  };

  return (
    <div className="space-y-6 animate-ring-enter">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white [text-wrap:balance]">
          {t.qrSms.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          {t.qrSms.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Counter QR Standee vs 360° City Roundabout LED Hub */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setEntryMode('standee')}
                className={`flex-1 min-h-[40px] px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  entryMode === 'standee'
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>{t.qrSms.qrStandeeTab}</span>
              </button>
              <button
                type="button"
                onClick={() => setEntryMode('hub')}
                className={`flex-1 min-h-[40px] px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  entryMode === 'hub'
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Radio className="w-4 h-4" />
                <span>{t.qrSms.ringHubTab}</span>
              </button>
            </div>

            {entryMode === 'standee' ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 flex flex-col items-center text-center gap-4">
                <div className="text-xs font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                  COUNTER QR STANDEE · {activeHubCity.name.toUpperCase()}
                </div>

                {/* Deterministic Crisp SVG QR Standee Graphic */}
                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <svg
                    width="156"
                    height="156"
                    viewBox="0 0 156 156"
                    role="img"
                    aria-label="RING Bazaar QR Standee Matrix"
                    className="text-slate-900"
                  >
                    <rect width="156" height="156" fill="#ffffff" />
                    <rect x="8" y="8" width="40" height="40" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="20" y="20" width="16" height="16" rx="2" fill="currentColor" />
                    <rect x="108" y="8" width="40" height="40" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="120" y="20" width="16" height="16" rx="2" fill="currentColor" />
                    <rect x="8" y="108" width="40" height="40" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="20" y="120" width="16" height="16" rx="2" fill="currentColor" />
                    <rect x="60" y="12" width="10" height="10" fill="currentColor" />
                    <rect x="82" y="12" width="14" height="10" fill="currentColor" />
                    <rect x="60" y="34" width="14" height="10" fill="currentColor" />
                    <rect x="86" y="34" width="10" height="10" fill="currentColor" />
                    <rect x="12" y="62" width="14" height="10" fill="currentColor" />
                    <rect x="34" y="62" width="10" height="14" fill="currentColor" />
                    <rect x="12" y="84" width="10" height="12" fill="currentColor" />
                    <rect x="34" y="88" width="14" height="10" fill="currentColor" />
                    <circle cx="78" cy="78" r="18" fill="#059669" />
                    <circle cx="78" cy="78" r="9" fill="none" stroke="#ffffff" strokeWidth="3" />
                    <rect x="108" y="64" width="12" height="12" fill="currentColor" />
                    <rect x="132" y="64" width="14" height="10" fill="currentColor" />
                    <rect x="108" y="88" width="14" height="12" fill="currentColor" />
                    <rect x="134" y="88" width="12" height="14" fill="currentColor" />
                    <rect x="62" y="112" width="12" height="12" fill="currentColor" />
                    <rect x="86" y="112" width="12" height="12" fill="currentColor" />
                    <rect x="112" y="112" width="14" height="14" fill="currentColor" />
                    <rect x="134" y="132" width="12" height="14" fill="currentColor" />
                    <rect x="62" y="134" width="14" height="12" fill="currentColor" />
                    <rect x="92" y="134" width="12" height="12" fill="currentColor" />
                  </svg>
                </div>

                <div className="space-y-1">
                  <div className="text-base font-bold text-slate-900 dark:text-white">
                    {config.platformTitle} · {activeHubCity.roundaboutName}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Scan at stall counter ({topCityShop?.qrToken ?? 'RING-PEW-101'}) or text <strong className="font-mono-tabular">BAZAAR</strong> to <strong className="font-mono-tabular">8390</strong>
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {CITY_PROFILES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setHubCityId(c.id)}
                      className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-lg border transition-colors ${
                        hubCityId === c.id
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 text-white relative min-h-[300px] flex flex-col justify-between p-6">
                  <img
                    src={activeHubCity.heroImage}
                    alt={`${activeHubCity.name} 360° RING Hub`}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/35" />

                  <div className="relative z-10 flex items-center justify-between text-xs font-mono-tabular text-amber-300">
                    <span>360° ROUNDABOUT LED HUB</span>
                    <span>{activeHubCity.name.toUpperCase()}</span>
                  </div>

                  <div className="relative z-10 my-4 flex items-center justify-center">
                    <div className="w-36 h-36 rounded-full border-2 border-amber-400/80 animate-ring-orbit flex items-center justify-center">
                      <div className="w-24 h-24 rounded-full border-2 border-dashed border-emerald-400/80 animate-ring-orbit-reverse flex items-center justify-center">
                        <span className="font-display font-bold text-lg tracking-wider text-white">
                          {config.platformTitle}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 space-y-1 text-center">
                    <div className="text-sm font-semibold">
                      {activeHubCity.roundaboutName}
                    </div>
                    <div className="text-xs text-slate-300">
                      City Leader: #{topCityShop?.rank ?? 1} {topCityShop?.name} ({topCityShop?.merit.totalScore}/100)
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-600 dark:text-slate-400 font-mono-tabular">
              Live QR/Web Sessions: <strong className="text-slate-900 dark:text-white">{kpis.qrWebSessions}</strong> / {kpis.targetSessions}
            </div>
            <button
              type="button"
              onClick={handleScanClick}
              disabled={scanning}
              className={`min-h-[44px] px-5 py-2.5 text-sm font-medium text-white rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${accentClasses.bg}`}
            >
              {scanSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.qrSms.scanRecorded}</span>
                </>
              ) : (
                <>
                  <QrCode className="w-4 h-4" />
                  <span>{scanning ? 'Logging Scan...' : t.qrSms.simulateScanBtn}</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right: Working SMS Short-Code 8390 Simulator */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{t.qrSms.smsTitle}</span>
              </h2>
              <span className="font-mono-tabular text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                Short-Code: 8390
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {t.qrSms.smsSubtitle}
            </p>
          </div>

          {/* Phone Conversation Viewport */}
          <div className="flex-1 min-h-[260px] max-h-[340px] overflow-y-auto rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.direction === 'outbound' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                    msg.direction === 'outbound'
                      ? 'bg-slate-900 dark:bg-emerald-700 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-mono-tabular'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 font-mono-tabular">
                  {msg.direction === 'outbound' ? 'You → 8390' : 'RING 8390'} · {msg.timestamp}
                </span>
              </div>
            ))}
          </div>

          {/* Quick SMS Prompts */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{t.qrSms.quickPrompts}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                'BAZAAR WATCH',
                'BAZAAR LAHORE FABRICS',
                'BAZAAR FAISALABAD',
                'BAZAAR SHOES',
                'کپڑے',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => submitSmsText(prompt)}
                  className="min-h-[36px] px-3 py-1.5 text-xs font-mono-tabular font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSmsForm} className="flex gap-2">
            <label htmlFor="sms-input" className="sr-only">
              {t.qrSms.smsPlaceholder}
            </label>
            <input
              id="sms-input"
              type="text"
              value={smsInput}
              onChange={(e) => setSmsInput(e.target.value)}
              placeholder={t.qrSms.smsPlaceholder}
              className="flex-1 min-h-[44px] px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={sendingSms || !smsInput.trim()}
              className={`min-h-[44px] px-4 py-2 text-sm font-medium text-white rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap disabled:opacity-50 ${accentClasses.bg}`}
            >
              <Send className="w-4 h-4" />
              <span>{t.qrSms.sendSms}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
