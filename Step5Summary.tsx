
import React from 'react';
import { ClaimState, MiscExpenses } from './types';
import LampiranD from './LampiranD';

interface Props {
  data: ClaimState;
  onMiscChange: (misc: Partial<MiscExpenses>) => void;
  onAdvanceChange: (val: number) => void;
}

const Step5Summary: React.FC<Props> = ({ data, onMiscChange, onAdvanceChange }) => {
  const handleMisc = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onMiscChange({ [name]: parseFloat(value) || 0 });
  };

  const getMiscVal = (key: keyof MiscExpenses) => Number(data.misc[key]) || 0;

  // Calculations (Gunakan data asal atau sorted adalah sama untuk jumlah)
  const totalKm = data.logs.reduce((sum, j) => sum + (Number(j.pergi.jarak) || 0) + (j.adaBalik ? (Number(j.balik.jarak) || 0) : 0), 0);
  const totalTolLogs = data.logs.reduce((sum, j) => sum + (Number(j.pergi.tol) || 0) + (j.adaBalik ? (Number(j.balik.tol) || 0) : 0), 0);
  
  const isKereta = data.info.kenderaanJenis === 'Kereta';
  const kadarPertama = isKereta ? data.mileageRates!.keretaPertama : data.mileageRates!.motosikalPertama;
  const kadarSeterusnya = isKereta ? data.mileageRates!.keretaSeterusnya : data.mileageRates!.motosikalSeterusnya;
  
  const km1 = Math.min(totalKm, 500);
  const km2 = Math.max(0, totalKm - 500);
  const amt1 = km1 * kadarPertama;
  const amt2 = km2 * kadarSeterusnya;
  const mileageTotal = amt1 + amt2;

  const transportTotal = (Number(data.transport.teksi) || 0) + (Number(data.transport.bas) || 0) + (Number(data.transport.keretaApi) || 0) + (Number(data.transport.feri) || 0) + (Number(data.transport.lainLain) || 0);
  
  const mealTotal = 
    ((Number(data.meals.sarapan.bil) || 0) * (Number(data.meals.sarapan.hari) || 0) * (Number(data.meals.sarapan.kadar) || 0)) +
    ((Number(data.meals.makanTengahHari.bil) || 0) * (Number(data.meals.makanTengahHari.hari) || 0) * (Number(data.meals.makanTengahHari.kadar) || 0)) +
    ((Number(data.meals.makanMalam.bil) || 0) * (Number(data.meals.makanMalam.hari) || 0) * (Number(data.meals.makanMalam.kadar) || 0));

  const harianTotal = ((Number(data.meals.harian.bil) || 0) * (Number(data.meals.harian.hari) || 0) * (Number(data.meals.harian.kadar) || 0));
  
  const sectionAMealHarianTotal = mealTotal + harianTotal;
  const partATotal = mileageTotal + transportTotal + sectionAMealHarianTotal;
  const partBTotal = data.lodgings.reduce((sum, l) => sum + ((Number(l.bilangan) || 0) * (Number(l.kadar) || 0)), 0);
  
  const miscManualTotal = 
    getMiscVal('telefon') + 
    getMiscVal('pos') + 
    getMiscVal('dobi') + 
    getMiscVal('airportTax') + 
    getMiscVal('lebihanBagasi') + 
    getMiscVal('parking');
  
  const miscTotal = miscManualTotal + totalTolLogs + getMiscVal('tol') + getMiscVal('saringan') + getMiscVal('kemasukanPremis');
  
  const grandTotal = partATotal + partBTotal + miscTotal;
  const nettTotal = grandTotal - (Number(data.advance) || 0);

  // Ambil bulan daripada log paling awal
  const firstDate = data.logs.map(l => l.tarikh).filter(Boolean).sort()[0];
  const bulanTuntutan = firstDate
    ? new Date(firstDate).toLocaleString('ms-MY', { month: 'long', year: 'numeric' }).toUpperCase() 
    : 'JANUARI 2025';

  const MISC_LABELS: Record<keyof MiscExpenses, string> = {
    telefon: 'Komunikasi',
    pos: 'Dokumentasi',
    dobi: 'Dobi',
    airportTax: 'Cukai Lapangan Terbang',
    lebihanBagasi: 'Lebihan Bagasi',
    parking: 'Tempat Letak Kereta',
    tol: 'Tol (Manual Tambahan)',
    saringan: 'Bayaran Berkaitan Kesihatan',
    kemasukanPremis: 'Kemasukan ke Premis / Kawasan',
  };

  return (
    <div className="space-y-12 print:space-y-0">
      {/* UI INTERAKTIF (NO-PRINT) */}
      <div className="no-print space-y-8 animate-fadeIn">
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Bahagian C: Belanja Pelbagai</h2>
              <p className="text-sm text-slate-500 mt-1">Masukkan resit tempat letak kereta, tol tambahan, pos dan belanja rasmi lain.</p>
            </div>
            <div className="text-xs font-semibold text-teal-700 tabular-nums">
              Tol Automatik dari Log: <span className="font-extrabold">RM {totalTolLogs.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-emerald-50/35 border border-emerald-100 rounded-2xl p-5 sm:p-6">
            {(Object.entries(data.misc) as Array<[keyof MiscExpenses, number]>).map(([key, value]) => {
              const isAutoTolLocked = key === 'tol' && totalTolLogs > 0;
              return (
                <div key={key} className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">{MISC_LABELS[key] || key}</label>
                  <div className="relative group">
                    <span className="absolute left-3.5 top-2.5 text-emerald-700 text-xs font-bold">RM</span>
                    <input
                      type="number"
                      step="0.01"
                      name={key}
                      value={value || ''}
                      placeholder="0.00"
                      onChange={handleMisc}
                      disabled={isAutoTolLocked}
                      className={`w-full border rounded-xl py-2 pr-3.5 pl-10 text-sm text-right font-bold font-mono tabular-nums outline-none transition-all ${
                        isAutoTolLocked
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-white border-emerald-200 text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Papan Rumusan Berwarna */}
        <section className="bg-gradient-to-br from-[#0F294A] via-[#1D4ED8] to-[#0D9488] text-white rounded-3xl p-6 sm:p-10 shadow-xl shadow-blue-950/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-amber-400/15 rounded-full -mr-28 -mt-28 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-emerald-400/15 rounded-full -ml-28 -mb-28 blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-white/15 pb-5">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">Rumusan Keseluruhan Tuntutan</h2>
                <p className="text-xs text-blue-100 mt-0.5">Semakan akhir jumlah tuntutan WP 1.4 sebelum cetakan Lampiran D</p>
              </div>
              <span className="text-xs font-bold text-amber-300 tabular-nums">{bulanTuntutan}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 space-y-3">
                <div className="flex justify-between items-center p-4 rounded-2xl bg-white/10 border border-white/15">
                  <div>
                    <div className="text-xs font-bold text-sky-200">Bahagian A</div>
                    <div className="text-[11px] text-blue-100/80">Perbatuan, Tambang & Makan</div>
                  </div>
                  <span className="text-lg font-extrabold font-mono tabular-nums text-white">RM {partATotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center p-4 rounded-2xl bg-white/10 border border-white/15">
                  <div>
                    <div className="text-xs font-bold text-amber-200">Bahagian B</div>
                    <div className="text-[11px] text-blue-100/80">Bayaran Sewa Hotel & Lojing</div>
                  </div>
                  <span className="text-lg font-extrabold font-mono tabular-nums text-white">RM {partBTotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center p-4 rounded-2xl bg-white/10 border border-white/15">
                  <div>
                    <div className="text-xs font-bold text-emerald-200">Bahagian C</div>
                    <div className="text-[11px] text-blue-100/80">Belanja Pelbagai & Tol</div>
                  </div>
                  <span className="text-lg font-extrabold font-mono tabular-nums text-white">RM {miscTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="lg:col-span-7 bg-slate-950/30 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-white/20 flex flex-col justify-between gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                  <div>
                    <span className="text-sky-200 text-xs font-bold block mb-1">Jumlah Kasar (A + B + C)</span>
                    <span className="text-3xl sm:text-4xl font-extrabold text-white font-mono tabular-nums">RM {grandTotal.toFixed(2)}</span>
                  </div>
                  <div className="sm:text-right">
                    <label className="text-amber-300 text-xs font-bold block mb-1.5">Tolak: Pendahuluan Diri</label>
                    <div className="inline-flex items-center gap-2 bg-white/10 border border-amber-300/40 rounded-xl px-3.5 py-2">
                      <span className="text-amber-300 text-sm font-bold">RM</span>
                      <input
                        type="number"
                        step="0.01"
                        value={data.advance || ''}
                        placeholder="0.00"
                        onChange={(e) => onAdvanceChange(parseFloat(e.target.value) || 0)}
                        className="bg-transparent text-right font-extrabold font-mono tabular-nums w-28 outline-none text-amber-300 text-xl placeholder-amber-200/40"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                  <div>
                    <span className="text-emerald-300 text-sm font-extrabold block">Baki Bersih Dituntut</span>
                    <span className="text-xs text-blue-100/80">Amaun bersih selepas tolakan pendahuluan</span>
                  </div>
                  <span className="text-4xl sm:text-5xl font-extrabold text-emerald-300 font-mono tabular-nums">RM {nettTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="flex flex-col items-center gap-3 py-4">
          <button
            onClick={() => window.print()}
            className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 hover:from-emerald-700 hover:via-teal-700 hover:to-blue-700 text-white px-10 py-4 rounded-2xl font-extrabold text-base sm:text-lg shadow-xl shadow-teal-700/25 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-3 whitespace-nowrap"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
            Jana Lampiran D (PDF)
          </button>
          <p className="text-xs text-slate-500">Dokumen cetakan akan dijana dalam format rasmi Lampiran D WP 1.4</p>
        </div>
      </div>

      <LampiranD
        data={data}
        totals={{ totalKm, totalTolLogs, mileageTotal, transportTotal, mealTotal, harianTotal, partBTotal, miscTotal, grandTotal }}
      />
    </div>
  );
};

export default Step5Summary;
