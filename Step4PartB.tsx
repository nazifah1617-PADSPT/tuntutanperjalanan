import React from 'react';
import { HotelLodging } from './types';

interface Props {
  lodgings: HotelLodging[];
  onChange: (lodgings: HotelLodging[]) => void;
}

const Step4PartB: React.FC<Props> = ({ lodgings, onChange }) => {
  const addRow = () => {
    const newLodging: HotelLodging = {
      jenis: 'Hotel',
      bilangan: 0,
      kadar: 0,
      tarikh: '',
      alamat: ''
    };
    onChange([...lodgings, newLodging]);
  };

  const updateRow = (idx: number, field: keyof HotelLodging, value: any) => {
    const newRows = [...lodgings];
    newRows[idx] = { ...newRows[idx], [field]: value };
    onChange(newRows);
  };

  const removeRow = (idx: number) => {
    onChange(lodgings.filter((_, i) => i !== idx));
  };

  const total = lodgings.reduce((sum, l) => sum + ((Number(l.bilangan) || 0) * (Number(l.kadar) || 0)), 0);

  return (
    <div className="animate-fadeIn space-y-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Bahagian B: Sewa Hotel (BSH) & Lojing</h2>
          <p className="text-sm text-slate-500 mt-1">Rekodkan tuntutan penginapan hotel berserta resit atau elaun lojing rasmi.</p>
        </div>
        <button
          onClick={addRow}
          className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all active:scale-95 whitespace-nowrap shrink-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
          Tambah Penginapan
        </button>
      </div>

      <div className="space-y-5">
        {lodgings.length === 0 ? (
          <div className="py-16 px-6 text-center border-2 border-dashed border-amber-200 rounded-2xl bg-amber-50/35">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-900">Tiada Tuntutan Penginapan</h3>
            <p className="text-sm text-slate-500 mt-1 mb-5">Klik butang di bawah sekiranya anda menginap di hotel atau lojing sepanjang urusan rasmi.</p>
            <button
              onClick={addRow}
              className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
              Tambah Tuntutan Pertama
            </button>
          </div>
        ) : (
          lodgings.map((l, idx) => {
            const rowTotal = (Number(l.bilangan) || 0) * (Number(l.kadar) || 0);
            const isHotel = l.jenis === 'Hotel';
            return (
              <div
                key={idx}
                className={`rounded-2xl border overflow-hidden shadow-sm transition-all ${
                  isHotel ? 'border-amber-200 bg-amber-50/25' : 'border-indigo-200 bg-indigo-50/25'
                }`}
              >
                <div className={`px-5 py-3 border-b flex justify-between items-center ${
                  isHotel ? 'bg-amber-50 border-amber-200/80' : 'bg-indigo-50 border-indigo-200/80'
                }`}>
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-lg text-white text-xs font-extrabold flex items-center justify-center tabular-nums ${
                      isHotel ? 'bg-amber-500' : 'bg-indigo-600'
                    }`}>
                      {idx + 1}
                    </span>
                    <span className={`text-xs font-extrabold uppercase tracking-wide ${
                      isHotel ? 'text-amber-900' : 'text-indigo-900'
                    }`}>
                      {isHotel ? 'Bayaran Sewa Hotel (BSH)' : 'Elaun Lojing'}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-extrabold font-mono tabular-nums text-slate-900">
                      RM {rowTotal.toFixed(2)}
                    </span>
                    <button
                      onClick={() => removeRow(idx)}
                      aria-label="Padam penginapan"
                      className="text-xs font-bold text-rose-600 hover:bg-rose-50 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      Padam
                    </button>
                  </div>
                </div>

                <div className="p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Jenis Penginapan</label>
                    <select
                      value={l.jenis}
                      onChange={(e) => updateRow(idx, 'jenis', e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    >
                      <option value="Hotel">Hotel (BSH)</option>
                      <option value="Lojing">Lojing</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Bil. Malam / Hari</label>
                    <input
                      type="number"
                      value={l.bilangan || ''}
                      placeholder="0"
                      onChange={(e) => updateRow(idx, 'bilangan', parseInt(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-bold text-center font-mono tabular-nums focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Kadar Semalam (RM)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={l.kadar || ''}
                      placeholder="0.00"
                      onChange={(e) => updateRow(idx, 'kadar', parseFloat(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-bold text-right font-mono tabular-nums focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Tarikh Menginap</label>
                    <input
                      type="date"
                      value={l.tarikh}
                      onChange={(e) => updateRow(idx, 'tarikh', e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 tabular-nums focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Nama & Alamat Hotel / Lojing</label>
                    <textarea
                      value={l.alamat}
                      onChange={(e) => updateRow(idx, 'alamat', e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none h-20 resize-none"
                      placeholder="Masukkan nama hotel atau alamat penuh tempat menginap..."
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="pt-2 flex justify-end">
        <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-7 py-4 rounded-2xl shadow-lg shadow-amber-500/20">
          <div className="text-xs font-semibold text-amber-100">Jumlah Keseluruhan Bahagian B</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums mt-0.5">RM {total.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
};

export default Step4PartB;
