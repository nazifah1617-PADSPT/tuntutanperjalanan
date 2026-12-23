import React, { useEffect, useRef } from 'react';
import { JourneyGroup, JourneyLeg } from './types';

interface Props {
  logs: JourneyGroup[];
  onChange: (logs: JourneyGroup[]) => void;
}

const Step2JourneyLog: React.FC<Props> = ({ logs, onChange }) => {
  // ID rekod yang baru ditambah, supaya skrin terus bergerak ke kad tersebut
  const rekodBaru = useRef<string | null>(null);

  useEffect(() => {
    if (!rekodBaru.current) return;
    const kad = document.getElementById(`rekod-${rekodBaru.current}`);
    rekodBaru.current = null;
    kad?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Fokus pada ruangan Tujuan (tarikh sudah diisi daripada rekod sebelumnya)
    kad?.querySelector<HTMLInputElement>('input[type="text"]')?.focus({ preventScroll: true });
  }, [logs]);

  const addJourney = () => {
    const newJourney: JourneyGroup = {
      id: Math.random().toString(36).substr(2, 9),
      tarikh: logs.length > 0 ? logs[logs.length - 1].tarikh : '',
      tujuan: '',
      adaBalik: true,
      pergi: { waktuBertolak: '', waktuSampai: '', tempohJam: 0, tempohMinit: 0, dari: 'Pejabat', ke: '', jarak: 0, tol: 0, tolMasuk: '', tolKeluar: '', senaraiTol: [] },
      balik: { waktuBertolak: '', waktuSampai: '', tempohJam: 0, tempohMinit: 0, dari: '', ke: 'Pejabat', jarak: 0, tol: 0, tolMasuk: '', tolKeluar: '', senaraiTol: [] }
    };
    rekodBaru.current = newJourney.id;
    onChange([...logs, newJourney]);
  };

  const calculateArrivalTime = (startTime: string, hours: number, minutes: number): string => {
    if (!startTime) return '';
    const [hStr, mStr] = startTime.split(':');
    const date = new Date();
    date.setHours(parseInt(hStr), parseInt(mStr) + (hours * 60) + minutes);
    return date.toTimeString().slice(0, 5);
  };

  const addToll = (id: string, legType: 'pergi' | 'balik') => {
    onChange(logs.map(j => {
      if (j.id === id) {
        const currentLeg = j[legType];
        const currentTolls = currentLeg.senaraiTol || [];
        return {
          ...j,
          [legType]: {
            ...currentLeg,
            senaraiTol: [...currentTolls, { id: Math.random().toString(36).substr(2, 9), tolMasuk: '', tolKeluar: '', amaun: 0 }]
          }
        };
      }
      return j;
    }));
  };

  const updateTollField = (id: string, legType: 'pergi' | 'balik', tollId: string, field: 'tolMasuk' | 'tolKeluar' | 'amaun', value: any) => {
    onChange(logs.map(j => {
      if (j.id === id) {
        const currentLeg = j[legType];
        const currentTolls = currentLeg.senaraiTol || [];
        const newTolls = currentTolls.map(t => t.id === tollId ? { ...t, [field]: value } : t);
        const newTotal = Math.round(newTolls.reduce((sum, t) => sum + (Number(t.amaun) || 0), 0) * 100) / 100;
        return {
          ...j,
          [legType]: {
            ...currentLeg,
            senaraiTol: newTolls,
            tol: newTotal > 0 || currentTolls.length > 0 ? newTotal : currentLeg.tol
          }
        };
      }
      return j;
    }));
  };

  const removeToll = (id: string, legType: 'pergi' | 'balik', tollId: string) => {
    onChange(logs.map(j => {
      if (j.id === id) {
        const currentLeg = j[legType];
        const currentTolls = currentLeg.senaraiTol || [];
        const newTolls = currentTolls.filter(t => t.id !== tollId);
        const newTotal = Math.round(newTolls.reduce((sum, t) => sum + (Number(t.amaun) || 0), 0) * 100) / 100;
        return {
          ...j,
          [legType]: {
            ...currentLeg,
            senaraiTol: newTolls,
            tol: newTotal
          }
        };
      }
      return j;
    }));
  };

  const updateLeg = (id: string, legType: 'pergi' | 'balik', field: keyof JourneyLeg, value: any) => {
    onChange(logs.map(j => {
      if (j.id === id) {
        let updatedLeg = { ...j[legType], [field]: value };

        if (['waktuBertolak', 'tempohJam', 'tempohMinit'].includes(field)) {
          const newTime = calculateArrivalTime(
            updatedLeg.waktuBertolak,
            updatedLeg.tempohJam || 0,
            updatedLeg.tempohMinit || 0
          );
          updatedLeg.waktuSampai = newTime;
        }

        const updates: any = { [legType]: updatedLeg };
        if (legType === 'pergi' && field === 'ke') updates.balik = { ...j.balik, dari: value };

        return { ...j, ...updates };
      }
      return j;
    }));
  };

  const removeJourney = (id: string) => onChange(logs.filter(j => j.id !== id));

  const inputClass =
    'w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all text-slate-800';
  const labelClass = 'block text-xs font-semibold text-slate-600 mb-1.5';

  return (
    <div className="animate-fadeIn space-y-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Log Perjalanan Rasmi</h2>
          <p className="text-sm text-slate-500 mt-1">Masukkan butiran perjalanan pergi dan balik mengikut kronologi tarikh.</p>
        </div>
        <button
          onClick={addJourney}
          className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-teal-600/20 transition-all active:scale-95 whitespace-nowrap shrink-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
          Tambah Rekod Perjalanan
        </button>
      </div>

      <div className="space-y-6">
        {logs.map((journey, idx) => {
          const cardKm = (Number(journey.pergi.jarak) || 0) + (journey.adaBalik ? (Number(journey.balik.jarak) || 0) : 0);
          const cardTol = (Number(journey.pergi.tol) || 0) + (journey.adaBalik ? (Number(journey.balik.tol) || 0) : 0);

          return (
            <div key={journey.id} id={`rekod-${journey.id}`} className="scroll-mt-28 border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
              {/* Header Kad Berwarna */}
              <div className="bg-gradient-to-r from-blue-50 via-teal-50/70 to-emerald-50/50 px-5 sm:px-6 py-3.5 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-teal-600 text-white text-xs font-extrabold flex items-center justify-center tabular-nums">
                    {idx + 1}
                  </span>
                  <input
                    type="date"
                    value={journey.tarikh}
                    onChange={(e) => onChange(logs.map(l => l.id === journey.id ? { ...l, tarikh: e.target.value } : l))}
                    className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-bold text-slate-800 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 outline-none cursor-pointer tabular-nums"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-xs font-semibold text-slate-600 flex items-center gap-2 tabular-nums">
                    <span className="text-blue-700 font-bold">{cardKm.toFixed(1)} km</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-teal-700 font-bold">RM {cardTol.toFixed(2)} tol</span>
                  </div>
                  <button
                    onClick={() => removeJourney(journey.id)}
                    aria-label="Padam rekod perjalanan"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-6">
                <div>
                  <label className={labelClass}>Tujuan / Urusan Rasmi</label>
                  <input
                    type="text"
                    value={journey.tujuan}
                    onChange={(e) => onChange(logs.map(l => l.id === journey.id ? { ...l, tujuan: e.target.value } : l))}
                    className={`${inputClass} font-bold uppercase`}
                    placeholder="Contoh: Menghadiri Mesyuarat Penyelarasan di Putrajaya"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  {/* A. Perjalanan Pergi (Tema Biru) */}
                  <div className="bg-blue-50/45 border border-blue-200/80 rounded-2xl p-5 space-y-5 flex flex-col">
                    <div className="flex items-center justify-between border-b border-blue-200/70 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-md bg-blue-600 text-white text-xs font-extrabold flex items-center justify-center">A</span>
                        <span className="text-xs font-extrabold text-blue-900 uppercase tracking-wide">Perjalanan Pergi</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className={labelClass}>Bertolak</label>
                        <input type="time" value={journey.pergi.waktuBertolak} onChange={(e) => updateLeg(journey.id, 'pergi', 'waktuBertolak', e.target.value)} className={`${inputClass} tabular-nums`} />
                      </div>
                      <div className="col-span-2">
                        <label className={labelClass}>Jangkaan Tempoh</label>
                        <div className="flex items-center gap-2">
                          <input type="number" placeholder="Jam" value={journey.pergi.tempohJam || ''} onChange={(e) => updateLeg(journey.id, 'pergi', 'tempohJam', parseInt(e.target.value) || 0)} className={`${inputClass} text-center tabular-nums`} />
                          <span className="text-xs font-bold text-blue-700">J</span>
                          <input type="number" placeholder="Minit" value={journey.pergi.tempohMinit || ''} onChange={(e) => updateLeg(journey.id, 'pergi', 'tempohMinit', parseInt(e.target.value) || 0)} className={`${inputClass} text-center tabular-nums`} />
                          <span className="text-xs font-bold text-blue-700">M</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={labelClass}>Dari</label>
                        <input type="text" value={journey.pergi.dari} onChange={(e) => updateLeg(journey.id, 'pergi', 'dari', e.target.value)} className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>Ke</label>
                        <input type="text" value={journey.pergi.ke} onChange={(e) => updateLeg(journey.id, 'pergi', 'ke', e.target.value)} className={inputClass} />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Waktu Sampai (Automatik)</label>
                        <input type="time" readOnly value={journey.pergi.waktuSampai} className={`${inputClass} bg-blue-100/60 border-blue-200 font-bold text-blue-800 cursor-not-allowed tabular-nums`} />
                      </div>
                    </div>

                    {/* Senarai Tol Pergi */}
                    <div className="space-y-2.5 pt-1">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-semibold text-slate-700">Senarai Tol (Pergi)</label>
                        <button type="button" onClick={() => addToll(journey.id, 'pergi')} className="text-xs text-blue-700 hover:text-blue-800 font-bold hover:underline flex items-center gap-1 whitespace-nowrap">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                          Tambah Tol
                        </button>
                      </div>
                      {(journey.pergi.senaraiTol || []).map((t, tIdx) => (
                        <div key={t.id} className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-xl border border-blue-100">
                          <div className="col-span-1 text-center text-[11px] font-bold text-blue-600 tabular-nums">#{tIdx + 1}</div>
                          <div className="col-span-4">
                            <input type="text" placeholder="Tol Masuk" value={t.tolMasuk} onChange={e => updateTollField(journey.id, 'pergi', t.id, 'tolMasuk', e.target.value)} className={`${inputClass} !py-1.5 text-xs`} />
                          </div>
                          <div className="col-span-4">
                            <input type="text" placeholder="Tol Keluar" value={t.tolKeluar} onChange={e => updateTollField(journey.id, 'pergi', t.id, 'tolKeluar', e.target.value)} className={`${inputClass} !py-1.5 text-xs`} />
                          </div>
                          <div className="col-span-2">
                            <input type="number" step="0.01" placeholder="RM" value={t.amaun || ''} onChange={e => updateTollField(journey.id, 'pergi', t.id, 'amaun', parseFloat(e.target.value) || 0)} className={`${inputClass} !py-1.5 text-center text-xs font-mono tabular-nums`} />
                          </div>
                          <div className="col-span-1 text-center">
                            <button type="button" onClick={() => removeToll(journey.id, 'pergi', t.id)} className="text-slate-400 hover:text-rose-600 transition-colors">
                              <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                          </div>
                        </div>
                      ))}
                      {(!journey.pergi.senaraiTol || journey.pergi.senaraiTol.length === 0) && (
                        <div className="text-xs text-slate-400 text-center py-2.5 bg-white/70 rounded-xl border border-dashed border-blue-200">Tiada rekod tol ditambah.</div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 mt-auto border-t border-blue-200/70">
                      <div>
                        <label className={labelClass}>Jumlah Tol (RM)</label>
                        <input type="number" step="0.01" value={journey.pergi.tol} onChange={(e) => updateLeg(journey.id, 'pergi', 'tol', parseFloat(e.target.value) || 0)} className={`${inputClass} text-right font-bold text-blue-700 font-mono tabular-nums`} />
                      </div>
                      <div>
                        <label className={labelClass}>Jarak (KM)</label>
                        <input type="number" step="0.1" value={journey.pergi.jarak} onChange={(e) => updateLeg(journey.id, 'pergi', 'jarak', parseFloat(e.target.value) || 0)} className={`${inputClass} text-right font-extrabold text-slate-900 font-mono tabular-nums`} />
                      </div>
                    </div>
                  </div>

                  {/* B. Perjalanan Balik (Tema Amber) */}
                  <div className="bg-amber-50/45 border border-amber-200/80 rounded-2xl p-5 space-y-5 flex flex-col">
                    <div className="flex items-center justify-between border-b border-amber-200/70 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-md bg-amber-500 text-white text-xs font-extrabold flex items-center justify-center">B</span>
                        <span className="text-xs font-extrabold text-amber-900 uppercase tracking-wide">Perjalanan Balik</span>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={journey.adaBalik}
                          onChange={(e) => onChange(logs.map(l => l.id === journey.id ? { ...l, adaBalik: e.target.checked } : l))}
                          className="w-4 h-4 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                        />
                        <span className="text-xs font-semibold text-amber-900">Ada Perjalanan Balik</span>
                      </label>
                    </div>

                    {journey.adaBalik ? (
                      <>
                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <label className={labelClass}>Bertolak</label>
                            <input type="time" value={journey.balik.waktuBertolak} onChange={(e) => updateLeg(journey.id, 'balik', 'waktuBertolak', e.target.value)} className={`${inputClass} tabular-nums`} />
                          </div>
                          <div className="col-span-2">
                            <label className={labelClass}>Jangkaan Tempoh</label>
                            <div className="flex items-center gap-2">
                              <input type="number" placeholder="Jam" value={journey.balik.tempohJam || ''} onChange={(e) => updateLeg(journey.id, 'balik', 'tempohJam', parseInt(e.target.value) || 0)} className={`${inputClass} text-center tabular-nums`} />
                              <span className="text-xs font-bold text-amber-700">J</span>
                              <input type="number" placeholder="Minit" value={journey.balik.tempohMinit || ''} onChange={(e) => updateLeg(journey.id, 'balik', 'tempohMinit', parseInt(e.target.value) || 0)} className={`${inputClass} text-center tabular-nums`} />
                              <span className="text-xs font-bold text-amber-700">M</span>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>Dari</label>
                            <input type="text" value={journey.balik.dari} onChange={(e) => updateLeg(journey.id, 'balik', 'dari', e.target.value)} className={inputClass} />
                          </div>
                          <div>
                            <label className={labelClass}>Ke</label>
                            <input type="text" value={journey.balik.ke} onChange={(e) => updateLeg(journey.id, 'balik', 'ke', e.target.value)} className={inputClass} />
                          </div>
                          <div className="sm:col-span-2">
                            <label className={labelClass}>Waktu Sampai (Automatik)</label>
                            <input type="time" readOnly value={journey.balik.waktuSampai} className={`${inputClass} bg-amber-100/60 border-amber-200 font-bold text-amber-900 cursor-not-allowed tabular-nums`} />
                          </div>
                        </div>

                        {/* Senarai Tol Balik */}
                        <div className="space-y-2.5 pt-1">
                          <div className="flex justify-between items-center">
                            <label className="text-xs font-semibold text-slate-700">Senarai Tol (Balik)</label>
                            <button type="button" onClick={() => addToll(journey.id, 'balik')} className="text-xs text-amber-700 hover:text-amber-800 font-bold hover:underline flex items-center gap-1 whitespace-nowrap">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                              Tambah Tol
                            </button>
                          </div>
                          {(journey.balik.senaraiTol || []).map((t, tIdx) => (
                            <div key={t.id} className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-xl border border-amber-100">
                              <div className="col-span-1 text-center text-[11px] font-bold text-amber-600 tabular-nums">#{tIdx + 1}</div>
                              <div className="col-span-4">
                                <input type="text" placeholder="Tol Masuk" value={t.tolMasuk} onChange={e => updateTollField(journey.id, 'balik', t.id, 'tolMasuk', e.target.value)} className={`${inputClass} !py-1.5 text-xs`} />
                              </div>
                              <div className="col-span-4">
                                <input type="text" placeholder="Tol Keluar" value={t.tolKeluar} onChange={e => updateTollField(journey.id, 'balik', t.id, 'tolKeluar', e.target.value)} className={`${inputClass} !py-1.5 text-xs`} />
                              </div>
                              <div className="col-span-2">
                                <input type="number" step="0.01" placeholder="RM" value={t.amaun || ''} onChange={e => updateTollField(journey.id, 'balik', t.id, 'amaun', parseFloat(e.target.value) || 0)} className={`${inputClass} !py-1.5 text-center text-xs font-mono tabular-nums`} />
                              </div>
                              <div className="col-span-1 text-center">
                                <button type="button" onClick={() => removeToll(journey.id, 'balik', t.id)} className="text-slate-400 hover:text-rose-600 transition-colors">
                                  <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                              </div>
                            </div>
                          ))}
                          {(!journey.balik.senaraiTol || journey.balik.senaraiTol.length === 0) && (
                            <div className="text-xs text-slate-400 text-center py-2.5 bg-white/70 rounded-xl border border-dashed border-amber-200">Tiada rekod tol ditambah.</div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-2 mt-auto border-t border-amber-200/70">
                          <div>
                            <label className={labelClass}>Jumlah Tol (RM)</label>
                            <input type="number" step="0.01" value={journey.balik.tol} onChange={(e) => updateLeg(journey.id, 'balik', 'tol', parseFloat(e.target.value) || 0)} className={`${inputClass} text-right font-bold text-amber-800 font-mono tabular-nums`} />
                          </div>
                          <div>
                            <label className={labelClass}>Jarak (KM)</label>
                            <input type="number" step="0.1" value={journey.balik.jarak} onChange={(e) => updateLeg(journey.id, 'balik', 'jarak', parseFloat(e.target.value) || 0)} className={`${inputClass} text-right font-extrabold text-slate-900 font-mono tabular-nums`} />
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex-1 min-h-[200px] flex flex-col items-center justify-center border border-dashed border-amber-200 rounded-xl bg-white/60 p-6 text-center">
                        <p className="text-xs font-bold text-amber-800">Perjalanan Sehala Sahaja</p>
                        <p className="text-xs text-slate-500 mt-1">Tandakan kotak di atas jika terdapat perjalanan pulang.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {logs.length === 0 && (
          <div className="py-16 px-6 text-center border-2 border-dashed border-teal-200 rounded-2xl bg-teal-50/35">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 9m0 8V9" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-900">Belum Ada Rekod Perjalanan</h3>
            <p className="text-sm text-slate-500 mt-1 mb-5">Mulakan log perjalanan pertama anda untuk mengira jarak kilometer dan tol secara automatik.</p>
            <button
              onClick={addJourney}
              className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
              Tambah Rekod Pertama
            </button>
          </div>
        )}
      </div>

      {/* Butang terapung: sentiasa kelihatan walaupun sudah skrol ke bawah */}
      {logs.length > 0 && (
        <button
          onClick={addJourney}
          className="no-print fixed right-4 sm:right-8 bottom-20 z-50 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white px-5 py-3.5 rounded-full text-xs font-bold flex items-center gap-2 shadow-xl shadow-teal-900/30 transition-all active:scale-95 whitespace-nowrap"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
          Tambah Rekod Perjalanan
        </button>
      )}
    </div>
  );
};

export default Step2JourneyLog;
