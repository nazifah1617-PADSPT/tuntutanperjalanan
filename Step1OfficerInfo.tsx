import React from 'react';
import { OfficerInfo } from './types';

interface Props {
  info: OfficerInfo;
  onChange: (info: Partial<OfficerInfo>) => void;
}

const Step1OfficerInfo: React.FC<Props> = ({ info, onChange }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const val = e.target.type === 'number' ? parseFloat(value) || 0 : value;
    onChange({ [name]: val });
  };

  const inputClass =
    'w-full bg-slate-50/60 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all placeholder-slate-400 text-slate-800 font-medium';
  const labelClass = 'block text-xs font-semibold text-slate-600 mb-1.5';

  return (
    <div className="animate-fadeIn space-y-10">
      <div className="border-b border-slate-100 pb-5">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Maklumat Pegawai</h2>
        <p className="text-sm text-slate-500 mt-1">Lengkapkan butiran perkhidmatan, perbankan, kenderaan rasmi dan alamat anda.</p>
      </div>

      {/* Seksyen 1: Maklumat Perkhidmatan */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">01. Maklumat Perkhidmatan</h3>
            <p className="text-xs text-slate-500">Butiran pengenalan diri dan skim gaji pegawai</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-blue-50/35 border border-blue-100 rounded-2xl p-5 sm:p-6">
          <div className="md:col-span-2">
            <label className={labelClass}>Nama Penuh (Seperti Dalam Kad Pengenalan)</label>
            <input name="nama" value={info.nama} onChange={handleChange} className={`${inputClass} uppercase font-bold bg-white`} placeholder="NAMA PENUH ANDA" />
          </div>
          <div>
            <label className={labelClass}>No. Kad Pengenalan</label>
            <input name="ic" value={info.ic} onChange={handleChange} className={`${inputClass} bg-white tabular-nums`} placeholder="000000-00-0000" />
          </div>
          <div>
            <label className={labelClass}>Gred Jawatan</label>
            <input name="gred" value={info.gred} onChange={handleChange} className={`${inputClass} bg-white`} placeholder="Contoh: DG41 / N19" />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Jawatan Hakiki</label>
            <input name="jawatan" value={info.jawatan} onChange={handleChange} className={`${inputClass} bg-white`} placeholder="Contoh: Pegawai Perkhidmatan Pendidikan" />
          </div>
          <div>
            <label className={labelClass}>Gaji Pokok (RM)</label>
            <input type="number" step="0.01" name="gaji" value={info.gaji || ''} onChange={handleChange} placeholder="0.00" className={`${inputClass} bg-white text-right font-bold font-mono tabular-nums`} />
          </div>
          <div>
            <label className={labelClass}>Elaun Tetap (RM)</label>
            <input type="number" step="0.01" name="elaun" value={info.elaun || ''} onChange={handleChange} placeholder="0.00" className={`${inputClass} bg-white text-right font-bold font-mono tabular-nums`} />
          </div>
        </div>
      </section>

      {/* Seksyen 2: Perbankan & Perhubungan */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">02. Perbankan & Perhubungan</h3>
            <p className="text-xs text-slate-500">Maklumat pembayaran balik terus ke akaun bank</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 bg-emerald-50/35 border border-emerald-100 rounded-2xl p-5 sm:p-6">
          <div>
            <label className={labelClass}>Nama Bank</label>
            <input name="namaBank" value={info.namaBank} onChange={handleChange} className={`${inputClass} bg-white`} placeholder="Contoh: Maybank / CIMB" />
          </div>
          <div>
            <label className={labelClass}>No. Akaun Bank</label>
            <input name="akaunBank" value={info.akaunBank} onChange={handleChange} className={`${inputClass} bg-white font-mono tabular-nums`} placeholder="123456789012" />
          </div>
          <div>
            <label className={labelClass}>No. Telefon Bimbit</label>
            <input name="telefon" value={info.telefon} onChange={handleChange} className={`${inputClass} bg-white font-mono tabular-nums`} placeholder="01X-XXXXXXX" />
          </div>
        </div>
      </section>

      {/* Seksyen 3: Butiran Kenderaan Rasmi */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">03. Butiran Kenderaan Rasmi</h3>
            <p className="text-xs text-slate-500">Menentukan kadar perbatuan di Bahagian A</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 bg-amber-50/35 border border-amber-100 rounded-2xl p-5 sm:p-6">
          <div>
            <label className={labelClass}>Jenis Kenderaan</label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-white border border-slate-200 rounded-xl">
              {(['Kereta', 'Motosikal'] as const).map((jenis) => (
                <button
                  key={jenis}
                  type="button"
                  onClick={() => onChange({ kenderaanJenis: jenis })}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    info.kenderaanJenis === jenis
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-amber-50'
                  }`}
                >
                  {jenis}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className={labelClass}>Model / Jenama</label>
            <input name="kenderaanModel" value={info.kenderaanModel} onChange={handleChange} className={`${inputClass} bg-white`} placeholder="Contoh: Perodua Myvi" />
          </div>
          <div>
            <label className={labelClass}>No. Pendaftaran</label>
            <input name="noPendaftaran" value={info.noPendaftaran} onChange={handleChange} className={`${inputClass} bg-white uppercase font-bold`} placeholder="ABC 1234" />
          </div>
        </div>
      </section>

      {/* Seksyen 4: Alamat Rasmi & Kediaman */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">04. Alamat Rasmi & Kediaman</h3>
            <p className="text-xs text-slate-500">Digunakan untuk pengesahan jarak perjalanan</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-indigo-50/35 border border-indigo-100 rounded-2xl p-5 sm:p-6">
          <div>
            <label className={labelClass}>Alamat Pejabat</label>
            <textarea name="alamatPejabat" value={info.alamatPejabat} onChange={handleChange} className={`${inputClass} bg-white h-24 resize-none`} placeholder="Alamat lengkap tempat bertugas" />
          </div>
          <div>
            <label className={labelClass}>Alamat Rumah</label>
            <textarea name="alamatRumah" value={info.alamatRumah} onChange={handleChange} className={`${inputClass} bg-white h-24 resize-none`} placeholder="Alamat lengkap tempat tinggal" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Step1OfficerInfo;
