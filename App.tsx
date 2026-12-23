import React, { useState, useEffect, useMemo } from 'react';
import { ClaimState } from './types';
import { KADAR_MAKAN, KADAR_KERETA, KADAR_MOTOSIKAL } from './constants';
import { persistence, DraftEntry } from './persistence';
import { auth, onAuthStateChanged, signOut } from './firebase';
import Step1OfficerInfo from './Step1OfficerInfo';
import Step2JourneyLog from './Step2JourneyLog';
import Step3PartA from './Step3PartA';
import Step4PartB from './Step4PartB';
import Step5Summary from './Step5Summary';
import Auth from './Auth';

const initialClaim: ClaimState = {
  info: {
    nama: '', ic: '', jawatan: '', gred: '', akaunBank: '', namaBank: '', telefon: '',
    gaji: 0, elaun: 0, kenderaanJenis: 'Kereta', kenderaanModel: '', noPendaftaran: '',
    alamatPejabat: '', alamatRumah: ''
  },
  logs: [],
  transport: { teksi: 0, bas: 0, keretaApi: 0, feri: 0, lainLain: 0 },
  meals: {
    sarapan: { bil: 0, hari: 0, kadar: KADAR_MAKAN.SARAPAN },
    makanTengahHari: { bil: 0, hari: 0, kadar: KADAR_MAKAN.MAKAN_TENGAH_HARI },
    makanMalam: { bil: 0, hari: 0, kadar: KADAR_MAKAN.MAKAN_MALAM },
    harian: { bil: 0, hari: 0, kadar: KADAR_MAKAN.HARIAN },
  },
  lodgings: [],
  misc: { telefon: 0, pos: 0, dobi: 0, airportTax: 0, lebihanBagasi: 0, parking: 0, tol: 0, saringan: 0, kemasukanPremis: 0 },
  advance: 0,
  mileageRates: {
    keretaPertama: KADAR_KERETA.pertama,
    keretaSeterusnya: KADAR_KERETA.seterusnya,
    motosikalPertama: KADAR_MOTOSIKAL.pertama,
    motosikalSeterusnya: KADAR_MOTOSIKAL.seterusnya,
  }
};

const STEPS = [
  {
    label: 'Maklumat Pegawai',
    shortDesc: 'Profil & Kenderaan',
    activeBorder: 'border-blue-600',
    activeBg: 'bg-blue-600 text-white shadow-blue-600/25',
    activeText: 'text-blue-700',
    activeSurface: 'bg-blue-50/80',
    icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
  },
  {
    label: 'Log Perjalanan',
    shortDesc: 'Tarikh, Jarak & Tol',
    activeBorder: 'border-teal-600',
    activeBg: 'bg-teal-600 text-white shadow-teal-600/25',
    activeText: 'text-teal-700',
    activeSurface: 'bg-teal-50/80',
    icon: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 9m0 8V9'
  },
  {
    label: 'Bahagian A',
    shortDesc: 'Perbatuan & Makan',
    activeBorder: 'border-indigo-600',
    activeBg: 'bg-indigo-600 text-white shadow-indigo-600/25',
    activeText: 'text-indigo-700',
    activeSurface: 'bg-indigo-50/80',
    icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
  },
  {
    label: 'Bahagian B',
    shortDesc: 'Hotel & Lojing',
    activeBorder: 'border-amber-500',
    activeBg: 'bg-amber-500 text-white shadow-amber-500/25',
    activeText: 'text-amber-700',
    activeSurface: 'bg-amber-50/80',
    icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
  },
  {
    label: 'Rumusan & PDF',
    shortDesc: 'Bahagian C & Cetak',
    activeBorder: 'border-emerald-600',
    activeBg: 'bg-emerald-600 text-white shadow-emerald-600/25',
    activeText: 'text-emerald-700',
    activeSurface: 'bg-emerald-50/80',
    icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
  }
];

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<ClaimState>(initialClaim);
  const [currentDraftId, setCurrentDraftId] = useState<string>(() => 'draft_' + Date.now());
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error' | 'idle'>('idle');
  const [isDraftMenuOpen, setIsDraftMenuOpen] = useState(false);
  const [allDrafts, setAllDrafts] = useState<Record<string, DraftEntry>>({});

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const initData = async () => {
        setSaveStatus('saving');
        const data = await persistence.fetchDraftsForUser(user.uid);
        setAllDrafts(data);
        const lastId = Object.keys(data).sort((a, b) => new Date(data[b].lastUpdated).getTime() - new Date(data[a].lastUpdated).getTime())[0];
        if (lastId) {
          setCurrentDraftId(lastId);
          setFormData({
            ...data[lastId].data,
            mileageRates: data[lastId].data.mileageRates || initialClaim.mileageRates
          });
        }
        setSaveStatus('saved');
      };
      initData();
    }
  }, [user]);

  useEffect(() => {
    if (user && (formData.info.nama || formData.logs.length > 0)) {
      setSaveStatus('saving');
      const timer = setTimeout(async () => {
        const name = formData.info.nama || 'Tuntutan Tanpa Nama';
        const success = await persistence.saveDraft(currentDraftId, user.uid, name, formData);
        setAllDrafts(persistence.getAllDrafts());
        setSaveStatus(success ? 'saved' : 'error');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [formData, currentDraftId, user]);

  const handleLogout = async () => {
    await signOut(auth);
    setFormData(initialClaim);
    setCurrentStep(0);
  };

  // Ringkasan langsung untuk bar metrik atas
  const liveTotals = useMemo(() => {
    const totalKm = formData.logs.reduce(
      (sum, j) => sum + (Number(j.pergi.jarak) || 0) + (j.adaBalik ? (Number(j.balik.jarak) || 0) : 0),
      0
    );
    const totalTolLogs = formData.logs.reduce(
      (sum, j) => sum + (Number(j.pergi.tol) || 0) + (j.adaBalik ? (Number(j.balik.tol) || 0) : 0),
      0
    );
    const rates = formData.mileageRates || initialClaim.mileageRates!;
    const isKereta = formData.info.kenderaanJenis === 'Kereta';
    const r1 = isKereta ? rates.keretaPertama : rates.motosikalPertama;
    const r2 = isKereta ? rates.keretaSeterusnya : rates.motosikalSeterusnya;
    const mileageTotal = Math.min(totalKm, 500) * r1 + Math.max(0, totalKm - 500) * r2;

    const transportTotal =
      (Number(formData.transport.teksi) || 0) +
      (Number(formData.transport.bas) || 0) +
      (Number(formData.transport.keretaApi) || 0) +
      (Number(formData.transport.feri) || 0) +
      (Number(formData.transport.lainLain) || 0);

    const mealTotal =
      (Number(formData.meals.sarapan.bil) || 0) * (Number(formData.meals.sarapan.hari) || 0) * (Number(formData.meals.sarapan.kadar) || 0) +
      (Number(formData.meals.makanTengahHari.bil) || 0) * (Number(formData.meals.makanTengahHari.hari) || 0) * (Number(formData.meals.makanTengahHari.kadar) || 0) +
      (Number(formData.meals.makanMalam.bil) || 0) * (Number(formData.meals.makanMalam.hari) || 0) * (Number(formData.meals.makanMalam.kadar) || 0) +
      (Number(formData.meals.harian.bil) || 0) * (Number(formData.meals.harian.hari) || 0) * (Number(formData.meals.harian.kadar) || 0);

    const partBTotal = formData.lodgings.reduce((sum, l) => sum + (Number(l.bilangan) || 0) * (Number(l.kadar) || 0), 0);
    const miscTotal =
      (Object.values(formData.misc) as number[]).reduce((s, v) => s + (Number(v) || 0), 0) + totalTolLogs;

    const grandTotal = mileageTotal + transportTotal + mealTotal + partBTotal + miscTotal;
    return { totalKm, totalTolLogs, grandTotal };
  }, [formData]);

  if (authChecking) return (
    <div className="min-h-screen flex items-center justify-center bg-[#EEF3FB]">
      <div className="text-center">
        <div className="w-10 h-10 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-blue-900 text-xs font-semibold tracking-wide">Memuatkan Sistem WP 1.4...</p>
      </div>
    </div>
  );

  if (!user) return <Auth onLoginSuccess={() => {}} />;

  const activeStepMeta = STEPS[currentStep];

  return (
    <div className="min-h-screen pb-32 print:pb-0 print:min-h-0 print:block print:bg-white bg-[#F4F7FB] text-slate-900 flex flex-col font-sans antialiased">
      {/* Sidebar Arkib Tuntutan */}
      {isDraftMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/35 z-[100] flex justify-end no-print backdrop-blur-[2px]" onClick={() => setIsDraftMenuOpen(false)}>
          <div className="w-80 sm:w-96 bg-white h-full shadow-2xl flex flex-col animate-slideLeft border-l border-blue-100" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 bg-gradient-to-r from-[#0F294A] to-[#1D4ED8] text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold text-base">Arkib Tuntutan</h3>
                <p className="text-xs text-blue-100 mt-0.5">Pilih draf atau cipta tuntutan baru</p>
              </div>
              <button onClick={() => setIsDraftMenuOpen(false)} className="p-2 text-blue-100 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/50">
              <button
                onClick={() => { setCurrentDraftId('draft_' + Date.now()); setFormData(prev => ({ ...initialClaim, info: prev.info })); setIsDraftMenuOpen(false); setCurrentStep(0); }}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-xs font-bold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md shadow-blue-600/20 whitespace-nowrap"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                Cipta Tuntutan Baru
              </button>
              <div className="h-px bg-slate-200 w-full my-3"></div>
              {(Object.values(allDrafts) as DraftEntry[])
                .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
                .map(draft => (
                  <div
                    key={draft.id}
                    onClick={() => {
                      setCurrentDraftId(draft.id);
                      setFormData({ ...draft.data, mileageRates: draft.data.mileageRates || initialClaim.mileageRates });
                      setIsDraftMenuOpen(false);
                      setCurrentStep(0);
                    }}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      draft.id === currentDraftId
                        ? 'border-blue-500 bg-blue-50/80 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-slate-900 truncate uppercase">{draft.name || 'Draf Tanpa Nama'}</span>
                      {draft.id === currentDraftId && (
                        <span className="text-[11px] font-bold text-blue-700 shrink-0">Aktif</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-1.5 flex items-center gap-2 tabular-nums">
                      <span>{new Date(draft.lastUpdated).toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      <span aria-hidden="true">·</span>
                      <span>{(draft.data?.logs?.length || 0)} rekod</span>
                    </div>
                  </div>
                ))}
            </div>
            <div className="p-5 border-t border-slate-200 bg-white space-y-3">
              <div className="text-xs text-slate-500 truncate">Log masuk: <span className="font-semibold text-slate-700">{user.email}</span></div>
              <button onClick={handleLogout} className="w-full py-2.5 px-4 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors border border-rose-200 rounded-xl whitespace-nowrap">
                Log Keluar Sistem
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Jalur Warna Identiti di Atas */}
      <div className="h-1.5 bg-gradient-to-r from-blue-600 via-teal-500 to-amber-400 no-print" />

      {/* Header Korporat Berwarna */}
      <header className="bg-gradient-to-r from-[#0F294A] via-[#173B6F] to-[#1D4ED8] text-white no-print sticky top-0 z-[60] shadow-md shadow-blue-950/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex justify-between items-center gap-4 sm:gap-8">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              onClick={() => setIsDraftMenuOpen(true)}
              aria-label="Buka Arkib Tuntutan"
              className="p-2.5 bg-white/10 text-white rounded-xl hover:bg-white/20 border border-white/15 transition-colors shrink-0"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
              e-Tuntutan WP 1.4
            </span>
          </div>

          <div className="hidden md:flex items-center gap-4 text-xs text-blue-100 whitespace-nowrap">
            <span className="truncate max-w-[220px]">{user.email}</span>
            <span aria-hidden="true">·</span>
            <span className={saveStatus === 'saving' ? 'text-amber-300 font-semibold' : saveStatus === 'error' ? 'text-rose-300 font-semibold' : 'text-emerald-300 font-semibold'}>
              {saveStatus === 'saving' ? 'Menyimpan...' : saveStatus === 'error' ? 'Ralat Simpan' : 'Tersimpan'}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsDraftMenuOpen(true)}
              className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-900 rounded-xl text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              Arkib Draf
            </button>
          </div>
        </div>
      </header>

      {/* Konten Utama */}
      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 flex-grow mt-6 sm:mt-8 space-y-6 print:m-0 print:p-0 print:max-w-none print:space-y-0">
        {/* Ringkasan Pantas Langsung (Colorful 4-column Strip) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 no-print">
          <div className="bg-white rounded-2xl border border-blue-100 p-4 shadow-sm flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500 truncate">Jumlah Jarak</div>
              <div className="text-lg font-extrabold text-blue-700 tabular-nums">{liveTotals.totalKm.toFixed(1)} km</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-teal-100 p-4 shadow-sm flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500 truncate">Tol dari Log</div>
              <div className="text-lg font-extrabold text-teal-700 tabular-nums">RM {liveTotals.totalTolLogs.toFixed(2)}</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-amber-100 p-4 shadow-sm flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500 truncate">Rekod & Penginapan</div>
              <div className="text-lg font-extrabold text-amber-700 tabular-nums">{formData.logs.length} log · {formData.lodgings.length} bilik</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-4 shadow-sm shadow-emerald-600/20 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/15 text-white flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-emerald-100 truncate">Anggaran Kasar</div>
              <div className="text-lg font-extrabold text-white tabular-nums">RM {liveTotals.grandTotal.toFixed(2)}</div>
            </div>
          </div>
        </section>

        {/* Stepper Berwarna */}
        <nav className="no-print bg-white rounded-2xl border border-slate-200/80 shadow-sm p-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {STEPS.map((step, idx) => {
              const isActive = currentStep === idx;
              const isPast = idx < currentStep;
              return (
                <button
                  key={idx}
                  onClick={() => setCurrentStep(idx)}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                    isActive
                      ? `${step.activeSurface} ${step.activeBorder} shadow-sm`
                      : isPast
                      ? 'bg-emerald-50/40 border-emerald-200/70 hover:bg-emerald-50'
                      : 'bg-white border-transparent hover:bg-slate-50'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 shadow-sm ${
                      isActive
                        ? step.activeBg
                        : isPast
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isPast ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className={`text-xs font-bold truncate ${isActive ? step.activeText : isPast ? 'text-emerald-800' : 'text-slate-700'}`}>
                      {step.label}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{step.shortDesc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Kad Konten */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden mb-24 min-h-[580px] print:overflow-visible print:m-0 print:min-h-0 print:border-0 print:shadow-none print:rounded-none">
          <div className={`h-1 w-full no-print ${
            currentStep === 0 ? 'bg-blue-600' :
            currentStep === 1 ? 'bg-teal-600' :
            currentStep === 2 ? 'bg-indigo-600' :
            currentStep === 3 ? 'bg-amber-500' :
            'bg-emerald-600'
          }`} />
          <div className="p-6 sm:p-8 md:p-12 print:p-0">
            {currentStep === 0 && <Step1OfficerInfo info={formData.info} onChange={(i) => setFormData(p => ({ ...p, info: { ...p.info, ...i } }))} />}
            {currentStep === 1 && <Step2JourneyLog logs={formData.logs} onChange={(l) => setFormData(p => ({ ...p, logs: l }))} />}
            {currentStep === 2 && <Step3PartA logs={formData.logs} vehicleType={formData.info.kenderaanJenis} transport={formData.transport} meals={formData.meals} mileageRates={formData.mileageRates!} onTransportChange={(t) => setFormData(p => ({ ...p, transport: { ...p.transport, ...t } }))} onMealsChange={(m) => setFormData(p => ({ ...p, meals: { ...p.meals, ...m } }))} onMileageRatesChange={(mr) => setFormData(p => ({ ...p, mileageRates: { ...p.mileageRates!, ...mr } }))} />}
            {currentStep === 3 && <Step4PartB lodgings={formData.lodgings} onChange={(l) => setFormData(p => ({ ...p, lodgings: l }))} />}
            {currentStep === 4 && <Step5Summary data={formData} onMiscChange={(m) => setFormData(p => ({ ...p, misc: { ...p.misc, ...m } }))} onAdvanceChange={(a) => setFormData(p => ({ ...p, advance: a }))} />}
          </div>
        </div>
      </main>

      {/* Bar Kawalan Bawah */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 z-50 no-print shadow-[0_-4px_20px_rgba(15,41,74,0.06)]">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <button
            onClick={() => { window.scrollTo(0, 0); setCurrentStep(p => Math.max(0, p - 1)); }}
            disabled={currentStep === 0}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
              currentStep === 0
                ? 'text-slate-300 cursor-not-allowed'
                : 'text-slate-700 bg-slate-100 hover:bg-slate-200'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
            Kembali
          </button>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 hidden sm:flex tabular-nums">
            <span className={activeStepMeta.activeText}>{activeStepMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span>Langkah {currentStep + 1} daripada {STEPS.length}</span>
          </div>

          <button
            onClick={() => {
              if (currentStep === STEPS.length - 1) {
                window.print();
              } else {
                window.scrollTo(0, 0);
                setCurrentStep(p => Math.min(STEPS.length - 1, p + 1));
              }
            }}
            className={`flex items-center gap-2 px-6 sm:px-8 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 shadow-md ${
              currentStep === STEPS.length - 1
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-emerald-600/25'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-600/25'
            }`}
          >
            {currentStep === STEPS.length - 1 ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                Cetak Lampiran D
              </>
            ) : (
              <>
                Seterusnya
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
}
