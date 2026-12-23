import React from 'react';
import { JourneyGroup, PublicTransport, MealAllowance, MileageRates } from './types';

interface Props {
  logs: JourneyGroup[];
  vehicleType: 'Kereta' | 'Motosikal';
  transport: PublicTransport;
  meals: MealAllowance;
  mileageRates: MileageRates;
  onTransportChange: (val: Partial<PublicTransport>) => void;
  onMealsChange: (val: Partial<MealAllowance>) => void;
  onMileageRatesChange: (val: Partial<MileageRates>) => void;
}

const MEAL_LABELS: Record<keyof MealAllowance, string> = {
  sarapan: 'Sarapan Pagi',
  makanTengahHari: 'Makan Tengah Hari',
  makanMalam: 'Makan Malam',
  harian: 'Elaun Harian',
};

const TRANSPORT_LABELS: Record<keyof PublicTransport, string> = {
  teksi: 'Teksi / Kereta Sewa',
  bas: 'Bas',
  keretaApi: 'Kereta Api / ETS / LRT',
  feri: 'Feri / Bot',
  lainLain: 'Lain-lain Pengangkutan',
};

const Step3PartA: React.FC<Props> = ({
  logs,
  vehicleType,
  transport,
  meals,
  mileageRates,
  onTransportChange,
  onMealsChange,
  onMileageRatesChange,
}) => {
  const totalKm = logs.reduce((sum, j) => {
    const kmPergi = j.pergi.jarak || 0;
    const kmBalik = j.adaBalik ? (j.balik.jarak || 0) : 0;
    return sum + kmPergi + kmBalik;
  }, 0);

  // Jarak log hanya dikira pada kenderaan yang dipilih di Maklumat Pegawai
  const kiraPerbatuan = (jenis: 'Kereta' | 'Motosikal') => {
    const awalan = jenis === 'Kereta' ? 'kereta' : 'motosikal';
    const kunciPertama = `${awalan}Pertama` as keyof MileageRates;
    const kunciSeterusnya = `${awalan}Seterusnya` as keyof MileageRates;
    const jarak = jenis === vehicleType ? totalKm : 0;
    const km1 = Math.min(jarak, 500);
    const km2 = Math.max(0, jarak - 500);
    const amt1 = km1 * mileageRates[kunciPertama];
    const amt2 = km2 * mileageRates[kunciSeterusnya];
    return { jenis, kunciPertama, kunciSeterusnya, km1, km2, amt1, amt2, total: amt1 + amt2 };
  };

  const perbatuan = [kiraPerbatuan('Kereta'), kiraPerbatuan('Motosikal')];
  const mileageTotal = perbatuan[0].total + perbatuan[1].total;

  const handleRateChange = (key: keyof MileageRates, value: string) => {
    onMileageRatesChange({ [key]: parseFloat(value) || 0 });
  };

  const handleTransport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onTransportChange({ [name]: parseFloat(value) || 0 });
  };

  const handleMeal = (part: keyof MealAllowance, field: 'bil' | 'hari', value: string) => {
    onMealsChange({
      [part]: { ...meals[part], [field]: parseInt(value) || 0 },
    });
  };

  const transportTotal =
    (Number(transport.teksi) || 0) +
    (Number(transport.bas) || 0) +
    (Number(transport.keretaApi) || 0) +
    (Number(transport.feri) || 0) +
    (Number(transport.lainLain) || 0);

  const mealTotal =
    meals.sarapan.bil * meals.sarapan.hari * meals.sarapan.kadar +
    meals.makanTengahHari.bil * meals.makanTengahHari.hari * meals.makanTengahHari.kadar +
    meals.makanMalam.bil * meals.makanMalam.hari * meals.makanMalam.kadar +
    meals.harian.bil * meals.harian.hari * meals.harian.kadar;

  const partATotal = mileageTotal + transportTotal + mealTotal;

  return (
    <div className="space-y-10 animate-fadeIn">
      <div className="border-b border-slate-100 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Bahagian A: Elaun Perjalanan, Tambang & Makan</h2>
          <p className="text-sm text-slate-500 mt-1">Semak kadar perbatuan kenderaan serta masukkan tambang awam dan elaun makan.</p>
        </div>
        <div className="text-xs font-semibold text-indigo-700">
          Kenderaan aktif: <span className="font-extrabold">{vehicleType}</span> · {totalKm.toFixed(1)} km
        </div>
      </div>

      {/* 1. Elaun Perjalanan Kenderaan: Kereta, kemudian Motosikal */}
      {perbatuan.map((mileageCalc) => (
        <section key={mileageCalc.jenis} className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Elaun Perjalanan Kenderaan ({mileageCalc.jenis})</h3>
          </div>

          <div className="overflow-x-auto border border-indigo-200/80 rounded-2xl shadow-sm">
            <table className="min-w-full divide-y divide-indigo-100">
              <thead className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider">Kiraan Kilometer</th>
                  <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider">Jarak (KM)</th>
                  <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider">Kadar (RM / km)</th>
                  <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider">Jumlah (RM)</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                <tr className="hover:bg-indigo-50/30 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">500 km pertama</td>
                  <td className="px-4 py-3 text-center text-sm font-mono tabular-nums text-slate-700">{mileageCalc.km1.toFixed(2)}</td>
                  <td className="px-4 py-2 text-center">
                    <input
                      type="number"
                      step="0.01"
                      value={mileageRates[mileageCalc.kunciPertama]}
                      onChange={(e) => handleRateChange(mileageCalc.kunciPertama, e.target.value)}
                      className="w-24 border border-indigo-200 rounded-lg px-2 py-1.5 text-center text-sm font-bold text-indigo-700 font-mono tabular-nums focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                    />
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-bold font-mono tabular-nums text-slate-900">RM {mileageCalc.amt1.toFixed(2)}</td>
                </tr>
                <tr className="hover:bg-indigo-50/30 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">501 km dan seterusnya</td>
                  <td className="px-4 py-3 text-center text-sm font-mono tabular-nums text-slate-700">{mileageCalc.km2.toFixed(2)}</td>
                  <td className="px-4 py-2 text-center">
                    <input
                      type="number"
                      step="0.01"
                      value={mileageRates[mileageCalc.kunciSeterusnya]}
                      onChange={(e) => handleRateChange(mileageCalc.kunciSeterusnya, e.target.value)}
                      className="w-24 border border-indigo-200 rounded-lg px-2 py-1.5 text-center text-sm font-bold text-indigo-700 font-mono tabular-nums focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                    />
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-bold font-mono tabular-nums text-slate-900">RM {mileageCalc.amt2.toFixed(2)}</td>
                </tr>
                <tr className="bg-indigo-50/90">
                  <td colSpan={3} className="px-4 py-3.5 text-xs font-extrabold text-indigo-900 text-right uppercase tracking-wider">Jumlah Elaun Perjalanan Kenderaan</td>
                  <td className="px-4 py-3.5 text-right text-base font-extrabold text-indigo-700 font-mono tabular-nums">RM {mileageCalc.total.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {/* 2. Tuntutan Tambang Pengangkutan Awam (Tema Teal) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Tuntutan Tambang Pengangkutan Awam</h3>
          </div>
          <span className="text-sm font-extrabold text-teal-700 font-mono tabular-nums">RM {transportTotal.toFixed(2)}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-teal-50/40 border border-teal-100 rounded-2xl p-5">
          {(Object.keys(transport) as Array<keyof PublicTransport>).map((key) => (
            <div key={key} className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">{TRANSPORT_LABELS[key]}</label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-teal-700 text-xs font-bold">RM</span>
                <input
                  type="number"
                  step="0.01"
                  name={key}
                  value={transport[key] || ''}
                  onChange={handleTransport}
                  placeholder="0.00"
                  className="w-full bg-white border border-teal-200 rounded-xl py-2 pr-3.5 pl-10 text-sm text-right font-bold font-mono tabular-nums text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Tuntutan Elaun Makan / Harian (Tema Emerald) */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" /></svg>
          </div>
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Tuntutan Elaun Makan / Harian</h3>
        </div>

        <div className="overflow-x-auto border border-emerald-200/80 rounded-2xl shadow-sm">
          <table className="min-w-full divide-y divide-emerald-100">
            <thead className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider">Jenis Makan</th>
                <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider">Bil. Dituntut</th>
                <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider">Bil. Hari</th>
                <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider">Kadar (RM)</th>
                <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider">Jumlah (RM)</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {(['sarapan', 'makanTengahHari', 'makanMalam', 'harian'] as const).map((m) => (
                <tr key={m} className="hover:bg-emerald-50/30 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">{MEAL_LABELS[m]}</td>
                  <td className="px-4 py-2 text-center">
                    <input
                      type="number"
                      value={meals[m].bil || ''}
                      onChange={(e) => handleMeal(m, 'bil', e.target.value)}
                      placeholder="0"
                      className="w-20 border border-emerald-200 rounded-lg p-1.5 text-center text-sm font-bold font-mono tabular-nums focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </td>
                  <td className="px-4 py-2 text-center">
                    <input
                      type="number"
                      value={meals[m].hari || ''}
                      onChange={(e) => handleMeal(m, 'hari', e.target.value)}
                      placeholder="0"
                      className="w-20 border border-emerald-200 rounded-lg p-1.5 text-center text-sm font-bold font-mono tabular-nums focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </td>
                  <td className="px-4 py-3 text-center text-sm font-mono tabular-nums text-slate-600">
                    RM {meals[m].kadar.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-bold font-mono tabular-nums text-slate-900">
                    RM {(meals[m].bil * meals[m].hari * meals[m].kadar).toFixed(2)}
                  </td>
                </tr>
              ))}
              <tr className="bg-emerald-50/90">
                <td colSpan={4} className="px-4 py-3.5 text-xs font-extrabold text-emerald-900 text-right uppercase tracking-wider">Jumlah Elaun Makan / Harian</td>
                <td className="px-4 py-3.5 text-right text-base font-extrabold text-emerald-700 font-mono tabular-nums">RM {mealTotal.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Banner Jumlah Keseluruhan Bahagian A */}
      <div className="flex justify-end">
        <div className="bg-gradient-to-r from-indigo-700 to-blue-700 text-white px-7 py-4 rounded-2xl shadow-lg shadow-indigo-700/20 flex items-center gap-6">
          <div>
            <div className="text-xs font-semibold text-indigo-100">Jumlah Keseluruhan Bahagian A</div>
            <div className="text-2xl font-extrabold font-mono tabular-nums mt-0.5">RM {partATotal.toFixed(2)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Step3PartA;