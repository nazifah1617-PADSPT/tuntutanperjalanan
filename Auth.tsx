import React, { useState } from 'react';
import { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from './firebase';

interface Props {
  onLoginSuccess: () => void;
}

export default function Auth({ onLoginSuccess }: Props) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      onLoginSuccess();
    } catch (err: any) {
      setError('E-mel atau kata laluan tidak sah. Sila semak semula.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF3FB] flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      <div className="absolute -top-40 -left-40 w-[32rem] h-[32rem] rounded-full bg-blue-400/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[32rem] h-[32rem] rounded-full bg-teal-400/20 blur-3xl pointer-events-none" />

      <div className="max-w-5xl w-full bg-white rounded-3xl border border-blue-100 shadow-xl shadow-blue-950/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        {/* Panel Kiri: Identiti Visual Berwarna */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#0F294A] via-[#1D4ED8] to-[#0D9488] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-amber-400/15 rounded-full -mr-16 -mt-16 blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-56 h-56 bg-sky-300/15 rounded-full -ml-20 -mb-20 blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center mb-8 shadow-lg">
              <svg className="w-7 h-7 text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-xs font-semibold text-sky-200 tracking-wide mb-2">Portal Digital Penjawat Awam</p>
            <h1 className="text-3xl font-extrabold tracking-tight leading-tight text-white">
              e-Tuntutan WP 1.4
            </h1>
            <p className="text-sm text-blue-100/90 mt-4 leading-relaxed">
              Urus log perjalanan rasmi, kiraan perbatuan, elaun makan, penginapan dan cetakan Lampiran C dengan pantas serta teratur.
            </p>
          </div>

          <div className="relative z-10 mt-10 pt-8 border-t border-white/15 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
              </div>
              <div>
                <div className="text-xs font-bold text-white">Kiraan Automatik & Tepat</div>
                <div className="text-xs text-blue-100/80">Kadar kilometer, tol berganda & jumlah keseluruhan dikira serta-merta.</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-400/20 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
              </div>
              <div>
                <div className="text-xs font-bold text-white">Sedia Dicetak ke PDF</div>
                <div className="text-xs text-blue-100/80">Format rasmi 6 muka surat Lampiran C sedia untuk semakan dan pengesahan.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Panel Kanan: Borang Log Masuk / Daftar */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto">
            <div className="mb-8">
              <div className="inline-flex p-1 bg-slate-100 rounded-xl mb-6">
                <button
                  type="button"
                  onClick={() => { setIsLogin(true); setError(''); }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                    isLogin ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Log Masuk
                </button>
                <button
                  type="button"
                  onClick={() => { setIsLogin(false); setError(''); }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                    !isLogin ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Daftar Akaun Baru
                </button>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {isLogin ? 'Selamat Kembali' : 'Cipta Akaun Pegawai'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {isLogin
                  ? 'Masukkan e-mel dan kata laluan untuk mengakses draf tuntutan anda.'
                  : 'Daftar menggunakan e-mel rasmi untuk menyimpan rekod tuntutan secara automatik.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-rose-50 text-rose-700 p-3.5 rounded-xl text-xs font-semibold border border-rose-200 flex items-center gap-2.5">
                  <svg className="w-4 h-4 shrink-0 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">E-mel Rasmi</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-4 py-3 outline-none transition-all text-sm font-medium text-slate-900 placeholder-slate-400"
                  placeholder="nama@jabatan.gov.my"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Kata Laluan</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-4 py-3 outline-none transition-all text-sm font-medium text-slate-900 placeholder-slate-400"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm transition-all shadow-md whitespace-nowrap ${
                  loading
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                    : isLogin
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-600/25'
                    : 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-teal-600/25'
                }`}
              >
                {loading ? 'Sila Tunggu...' : isLogin ? 'Log Masuk ke Portal' : 'Daftar Akaun Sekarang'}
              </button>
            </form>

            <p className="text-center text-slate-400 text-xs mt-8">
              Portal Pengurusan Tuntutan Perjalanan Dalam Negeri (WP 1.4)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
