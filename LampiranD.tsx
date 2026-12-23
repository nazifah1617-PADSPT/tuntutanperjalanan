
import React from 'react';
import { ClaimState, JourneyLeg, MiscExpenses } from './types';

// Cetakan rasmi Lampiran D (WP1.4). Gaya cetakan berada dalam index.html (kelas .lampiran).

interface Props {
  data: ClaimState;
  totals: {
    totalKm: number;
    totalTolLogs: number;
    mileageTotal: number;
    transportTotal: number;
    mealTotal: number;
    harianTotal: number;
    partBTotal: number;
    miscTotal: number;
    grandTotal: number;
  };
}

const rm = (n: number) => (Number(n) || 0).toFixed(2);
const ribu = (n: number) => (Number(n) || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nilai = (n: number) => (Number(n) > 0 ? rm(n) : '');
const km = (n: number) => (Number(n) || 0).toFixed(1).replace(/\.0$/, '');

const formatDate = (dateStr: string) => {
  const parts = (dateStr || '').split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : dateStr || '';
};

const formatTime = (timeStr: string) => {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const jam = h % 12 || 12;
  return `${String(jam).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};

const senaraiTol = (leg: JourneyLeg) => {
  const pasangan = leg.senaraiTol && leg.senaraiTol.length > 0
    ? leg.senaraiTol.map(t => [t.tolMasuk, t.tolKeluar])
    : [[leg.tolMasuk, leg.tolKeluar], [leg.tolMasuk2, leg.tolKeluar2]];
  return pasangan.map(p => p.filter(Boolean).join(' - ')).filter(Boolean).join(', ');
};

const Kepala = () => (
  <div className="kepala"><span>Pekeliling Perbendaharaan Malaysia</span><span>WP1.4</span></div>
);

const Kotak = ({ children }: { children?: React.ReactNode }) => <span className="kotak">{children}</span>;

const Titik = () => <span className="titik" />;

const LampiranD: React.FC<Props> = ({ data, totals }) => {
  const { info, meals, transport, misc } = data;
  const { totalKm, totalTolLogs, mileageTotal, transportTotal, mealTotal, harianTotal, partBTotal, miscTotal, grandTotal } = totals;

  const logs = [...data.logs].sort((a, b) => {
    if (!a.tarikh) return 1;
    if (!b.tarikh) return -1;
    return a.tarikh.localeCompare(b.tarikh);
  });

  const bulan = logs[0]?.tarikh
    ? new Date(logs[0].tarikh).toLocaleString('ms-MY', { month: 'long', year: 'numeric' }).toUpperCase()
    : '';

  const isKereta = info.kenderaanJenis === 'Kereta';
  const rates = data.mileageRates!;
  const km1 = Math.min(totalKm, 500);
  const km2 = Math.max(0, totalKm - 500);

  const hotels = data.lodgings.filter(l => l.jenis === 'Hotel');
  const lojings = data.lodgings.filter(l => l.jenis === 'Lojing');
  const amaun = (l?: { bilangan: number; kadar: number }) => (l ? (Number(l.bilangan) || 0) * (Number(l.kadar) || 0) : 0);
  const jumlahHotel = hotels.reduce((s, l) => s + amaun(l), 0);
  const jumlahLojing = lojings.reduce((s, l) => s + amaun(l), 0);
  // Borang menyediakan sekurang-kurangnya dua ruangan
  const barisHotel = Array.from({ length: Math.max(2, hotels.length) }, (_, i) => hotels[i]);
  const barisLojing = Array.from({ length: Math.max(2, lojings.length) }, (_, i) => lojings[i]);
  const kadarLojing = lojings[0]?.kadar || 100;
  const malamLojing = lojings.reduce((s, l) => s + (Number(l.bilangan) || 0), 0);

  const m = (key: keyof MiscExpenses) => Number(misc[key]) || 0;
  const jumlahTol = m('tol') + totalTolLogs;
  const sectionA = mealTotal + harianTotal;
  const sectionC = mileageTotal + transportTotal;
  const advance = Number(data.advance) || 0;

  const barisKm = (label: string, jarak: number, kadar: number | undefined, aktif: boolean) => (
    <>
      <td>{label}</td>
      <td className="c b">{aktif && jarak > 0 ? km(jarak) : ''}</td>
      <td className="kanan-tiada">RM</td>
      <td className="c b kiri-tiada kanan-tiada">{kadar !== undefined ? rm(kadar) : ''}</td>
      <td className="r kiri-tiada">sen/km</td>
      <td className="c b">{rm(aktif && kadar !== undefined ? jarak * kadar : 0)}</td>
    </>
  );

  const leg = (l: JourneyLeg, warna: string) => {
    const tol = senaraiTol(l);
    return (
      <tr className="leg">
        <td className="c">{formatTime(l.waktuBertolak)}</td>
        <td className="c">{formatTime(l.waktuSampai)}</td>
        <td>
          <i>Dari {l.dari} ke {l.ke}</i>
          {(tol || Number(l.tol) > 0) && (
            <div className={`tol ${warna}`}><b>BUTIRAN TOL:</b> {tol} (RM {rm(l.tol)})</div>
          )}
        </td>
        <td className="c">{(Number(l.jarak) || 0).toFixed(1)}</td>
      </tr>
    );
  };

  return (
    <div className="print-only lampiran">

      {/* MUKA SURAT 1: MAKLUMAT PEGAWAI */}
      <div>
        <Kepala />
        <div className="r b lampiran-label">LAMPIRAN D</div>
        <div className="tajuk">
          BORANG TUNTUTAN ELAUN PERJALANAN DALAM NEGERI WP1.4<br />
          BAGI BULAN <span className="tajuk-titik">:</span> <span className="bulan">{bulan}</span>
        </div>

        <table className="pegawai">
          <colgroup><col style={{ width: '23.5%' }} /><col style={{ width: '36%' }} /><col style={{ width: '40.5%' }} /></colgroup>
          <tbody>
            <tr><th colSpan={3} className="band">MAKLUMAT PEGAWAI</th></tr>
            {([
              ['Nama (Huruf Besar)', info.nama.toUpperCase()],
              ['No. Kad Pengenalan', info.ic],
              ['Jawatan', info.jawatan],
              ['Gred', info.gred],
              ['No. Akaun Bank', info.akaunBank],
              ['Nama Bank', info.namaBank],
              ['No. Telefon', info.telefon],
            ] as const).map(([label, value]) => (
              <tr key={label}>
                <td><div className="label">{label}<span>:</span></div></td>
                <td colSpan={2} className="b">{value}</td>
              </tr>
            ))}
            <tr><td rowSpan={3} className="mid">Pendapatan (RM)</td><td colSpan={2}><span className="sub">Gaji (RM)</span>: <b>{ribu(info.gaji)}</b></td></tr>
            <tr><td colSpan={2}><span className="sub">Elaun-elaun (RM)</span>: <b>{ribu(info.elaun)}</b></td></tr>
            <tr><td colSpan={2}><span className="sub">Jumlah (RM)</span>: <b>{ribu((Number(info.gaji) || 0) + (Number(info.elaun) || 0))}</b></td></tr>
            <tr><td rowSpan={3} className="mid">Kenderaan</td><th>Kereta</th><th>Motosikal</th></tr>
            <tr>
              <td>Jenis/ Model: <b>{isKereta ? info.kenderaanModel : ''}</b></td>
              <td>Jenis/ Model: <b>{!isKereta ? info.kenderaanModel : ''}</b></td>
            </tr>
            <tr>
              <td>No. Pendaftaran: <b>{isKereta ? info.noPendaftaran : ''}</b></td>
              <td>No. Pendaftaran: <b>{!isKereta ? info.noPendaftaran : ''}</b></td>
            </tr>
            <tr><td className="mid">Alamat Pejabat</td><td colSpan={2} className="b mid alamat">{info.alamatPejabat}</td></tr>
            <tr><td className="mid">Alamat Rumah Pegawai yang<br />Didaftarkan di<br />Kementerian/Jabatan</td><td colSpan={2} className="b mid alamat">{info.alamatRumah}</td></tr>
            <tr><td className="ruang-pemandu">*Alamat Rumah Pemandu/ Juruiring/ Pengiring Rapat/ Pengawal Peribadi yang Didaftarkan di Kementerian/Jabatan<br />(jika berkaitan)</td><td colSpan={2} /></tr>
            <tr><td className="ruang-majikan">*Alamat Rumah Majikan<br />(Anggota Pentadbiran/Pegawai Pengurusan Tertinggi Gred JUSA B dan ke atas)(jika berkaitan)</td><td colSpan={2} /></tr>
          </tbody>
        </table>
        <div className="nota">
          - Sila tambah ruangan jika tidak mencukupi<br />
          *Ruangan ini diisi oleh pegawai yang layak membuat tuntutan Perjalanan di bawah PP WP1.6.
        </div>
      </div>

      {/* LOG PERJALANAN (kepala jadual diulang pada setiap muka surat) */}
      <div className="muka">
        <table className="log">
          <colgroup>
            <col style={{ width: '12.5%' }} /><col style={{ width: '11.5%' }} /><col style={{ width: '11.5%' }} />
            <col style={{ width: '55%' }} /><col style={{ width: '9.5%' }} />
          </colgroup>
          <thead>
            <tr><td colSpan={5} className="kepala-sel"><Kepala /></td></tr>
            <tr>
              <th rowSpan={2} className="mid">Tarikh</th>
              <th colSpan={2}>Waktu</th>
              <th rowSpan={2} className="mid">Tujuan / Tempat / Butiran Tol</th>
              <th rowSpan={2} className="mid">Jarak<br />(KM)</th>
            </tr>
            <tr><th>Bertolak</th><th>Sampai</th></tr>
          </thead>
          {logs.map((j, i) => (
            <tbody key={j.id || i} className="perjalanan">
              <tr>
                <td rowSpan={j.adaBalik ? 3 : 2} className="c b mid tarikh">{formatDate(j.tarikh)}</td>
                <td /><td />
                <td className="b tujuan">{j.tujuan}</td>
                <td />
              </tr>
              {leg(j.pergi, 'tol-pergi')}
              {j.adaBalik && leg(j.balik, 'tol-balik')}
            </tbody>
          ))}
          <tbody className="perjalanan">
            <tr className="jumlah-jarak">
              <td colSpan={4} className="r b">JUMLAH JARAK (KM):</td>
              <td className="c b">{totalKm.toFixed(1)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* A - MAKAN MINUM, B - PENGINAPAN (BSP) */}
      <div className="muka">
        <Kepala />
        <table>
          <tbody>
            <tr><th className="band" colSpan={2}>A - KEMUDAHAN MAKAN MINUM</th></tr>
            <tr>
              {['(SEMENANJUNG MALAYSIA)', '(SABAH/ SARAWAK/ WP LABUAN)'].map((kawasan, idx) => {
                const semenanjung = idx === 0;
                return (
                  <td key={kawasan} className="separuh">
                    <div className="blok tengah">ELAUN MAKAN/ ELAUN HARIAN<br />{kawasan}</div>
                    <div className="blok band-kecil">ELAUN MAKAN</div>
                    <table className="dalam">
                      <colgroup><col style={{ width: '28%' }} /><col style={{ width: '25%' }} /><col style={{ width: '28%' }} /><col style={{ width: '19%' }} /></colgroup>
                      <tbody>
                        <tr><th>Bahagian<br />Makan</th><th>Bil.<br />Dituntut</th><th className="mid">Bil. Hari</th><th className="mid">RM</th></tr>
                        {([
                          ['Sarapan Pagi (20%)', meals.sarapan],
                          ['Makan Tengah Hari (40%)', meals.makanTengahHari],
                          ['Makan Malam (40%)', meals.makanMalam],
                        ] as const).map(([label, v]) => (
                          <tr key={label} className="makan">
                            <td className="c mid">{label}</td>
                            <td className="c mid">{semenanjung ? v.bil || '' : ''}</td>
                            <td className="c mid">{semenanjung ? v.hari || '' : ''}</td>
                            <td className="c b mid">{rm(semenanjung ? v.bil * v.hari * v.kadar : 0)}</td>
                          </tr>
                        ))}
                        <tr><td className="c b">Jumlah</td><td /><td /><td className="c b">{rm(semenanjung ? mealTotal : 0)}</td></tr>
                      </tbody>
                    </table>
                    <div className="blok kira">
                      <span>RM</span><Kotak /><span>(Elaun Makan) x</span>
                      <Kotak>{semenanjung && mealTotal > 0 ? meals.sarapan.hari || '' : ''}</Kotak>
                      <span>hari = RM</span><b>{rm(semenanjung ? mealTotal : 0)}</b>
                    </div>
                    <div className="blok band-kecil">ELAUN HARIAN</div>
                    <div className="blok kira">
                      <span>RM</span><Kotak>{semenanjung && harianTotal > 0 ? rm(meals.harian.kadar) : ''}</Kotak><span>(Elaun Harian) x</span>
                      <Kotak>{semenanjung ? meals.harian.hari || '' : ''}</Kotak>
                      <span>hari = RM</span><span>{rm(semenanjung ? harianTotal : 0)}</span>
                    </div>
                    <div className="blok jumlah-blok"><b>Jumlah (RM)</b><b>{rm(semenanjung ? sectionA : 0)}</b></div>
                  </td>
                );
              })}
            </tr>
            <tr><td colSpan={2} className="r b jumlah-seksyen">JUMLAH (A - KEMUDAHAN MAKAN MINUM)<span>RM{rm(sectionA)}</span></td></tr>
          </tbody>
        </table>
        <div className="nota">- Sila tambah ruangan jika tidak mencukupi.</div>

        <table className="seksyen">
          <tbody>
            <tr><th className="band" colSpan={2}>B - KEMUDAHAN PENGINAPAN</th></tr>
            <tr>
              <th className="separuh putih">BAYARAN SEWA PENGINAPAN (BSP)<br />(SEMENANJUNG MALAYSIA)</th>
              <th className="separuh putih">BAYARAN SEWA PENGINAPAN (BSP)<br />(SABAH/ SARAWAK /WP LABUAN)</th>
            </tr>
            {barisHotel.map((h, i) => (
              <React.Fragment key={i}>
                <tr>
                  {[h, undefined].map((v, idx) => (
                    <td key={idx} className="tiada-pad">
                      <div className="kira">
                        <span>RM</span><Kotak>{v ? rm(v.kadar) : ''}</Kotak><span>(BSP) x</span>
                        <Kotak>{v?.bilangan || ''}</Kotak><span>hari = RM</span><span>{rm(amaun(v))}</span>
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  {[h, undefined].map((v, idx) => (
                    <td key={idx} className="resit">
                      (Termasuk Bayaran Perkhidmatan &amp; Cukai Perkhidmatan)
                      <div className="baris-titik">[Resit <span className="titik">{v ? 'DISERTAKAN' : ''}</span>]</div>
                    </td>
                  ))}
                </tr>
              </React.Fragment>
            ))}
            <tr>
              <td className="jumlah-penginapan"><span>Jumlah Bayaran Sewa Penginapan</span><b>RM{rm(jumlahHotel)}</b></td>
              <td className="jumlah-penginapan"><span>Jumlah Bayaran Sewa Penginapan</span><b>RM0.00</b></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* B - LOJING, C - PERJALANAN KENDERAAN */}
      <div className="muka">
        <Kepala />
        <table>
          <tbody>
            <tr>
              <th className="separuh putih">ELAUN LOJING (SEMENANJUNG MALAYSIA)</th>
              <th className="separuh putih">ELAUN LOJING (SABAH/ SARAWAK /WP LABUAN)</th>
            </tr>
            <tr>
              <td className="tiada-pad">
                <div className="kira">
                  <span>RM</span><Kotak>{kadarLojing}</Kotak><span>(Elaun Lojing) x</span>
                  <Kotak>{malamLojing}</Kotak><span>malam = RM</span><Kotak>{rm(jumlahLojing)}</Kotak>
                </div>
              </td>
              <td className="tiada-pad">
                <div className="kira">
                  <span>RM</span><Kotak /><span>(Elaun Lojing) x</span>
                  <Kotak /><span>malam = RM</span><Kotak>0.00</Kotak>
                </div>
              </td>
            </tr>
            {barisLojing.map((l, i) => (
              <tr key={i}>
                <td className="lojing">
                  <div>Tarikh Lojing: <b>{l?.tarikh ? formatDate(l.tarikh) : ''}</b></div>
                  <div className="alamat">Alamat Lojing: <b>{l?.alamat || ''}</b></div>
                </td>
                <td className="lojing"><div>Tarikh Lojing:</div><div>Alamat Lojing:</div></td>
              </tr>
            ))}
            <tr>
              <td className="jumlah-penginapan"><span>Jumlah Elaun Lojing</span><b>RM{rm(jumlahLojing)}</b></td>
              <td className="jumlah-penginapan"><span>Jumlah Elaun Lojing</span><b>RM0.00</b></td>
            </tr>
            <tr><td colSpan={2} className="r b jumlah-seksyen">JUMLAH (B - KEMUDAHAN PENGINAPAN)<span>RM{rm(partBTotal)}</span></td></tr>
          </tbody>
        </table>
        <div className="nota">Sila tambah ruangan jika tidak mencukupi.</div>

        <table className="seksyen kenderaan">
          <colgroup>
            <col style={{ width: '21%' }} /><col style={{ width: '16%' }} /><col style={{ width: '10%' }} />
            <col style={{ width: '6%' }} /><col style={{ width: '18%' }} /><col style={{ width: '8%' }} /><col style={{ width: '21%' }} />
          </colgroup>
          <tbody>
            <tr><th className="band biru" colSpan={7}>C - KEMUDAHAN PENGANGKUTAN</th></tr>
            <tr><th colSpan={7} className="putih">ELAUN PERJALANAN KENDERAAN</th></tr>
            <tr><th>Jenis Kenderaan</th><th>Kiraan Kilometer</th><th>Jarak (km)</th><th colSpan={3}>Kadar Sekilometer</th><th>Jumlah (RM)</th></tr>
            <tr><td rowSpan={2} className="c b mid">Kereta</td>{barisKm('500 km pertama', km1, rates.keretaPertama, isKereta)}</tr>
            <tr>{barisKm('501 km dan seterusnya', km2, rates.keretaSeterusnya, isKereta)}</tr>
            <tr><td rowSpan={2} className="c b mid">Motosikal</td>{barisKm('500 km pertama', km1, rates.motosikalPertama, !isKereta)}</tr>
            <tr>{barisKm('501 km dan seterusnya', km2, rates.motosikalSeterusnya, !isKereta)}</tr>
            <tr><td rowSpan={3} className="c b mid">Motobot/ motosangkut</td>{barisKm('10 kuasa kuda (k.k) dan ke bawah', 0, undefined, false)}</tr>
            <tr>{barisKm('lebih dari 10 k.k. hingga 25 k.k.', 0, undefined, false)}</tr>
            <tr>{barisKm('lebih dari 26 k.k.', 0, undefined, false)}</tr>
            <tr><td rowSpan={2} className="c b mid">Basikal</td>{barisKm('Kurang dari 10 hari', 0, undefined, false)}</tr>
            <tr>{barisKm('Lebih dari 10 hari', 0, undefined, false)}</tr>
            <tr><td colSpan={6} className="r b">Jumlah Elaun Perjalanan Kenderaan</td><td className="c b">{rm(mileageTotal)}</td></tr>
          </tbody>
        </table>
      </div>

      {/* C - TAMBANG AWAM, D - KEMUDAHAN LAIN */}
      <div className="muka">
        <Kepala />
        <table className="wang">
          <colgroup><col /><col style={{ width: '7%' }} /><col style={{ width: '11%' }} /></colgroup>
          <tbody>
            <tr><th className="band biru" colSpan={3}>TAMBANG PENGANGKUTAN AWAM</th></tr>
            {([
              ['Teksi/Kereta Sewa/e-Panggilan', transport.teksi],
              ['Bas', transport.bas],
              ['Kereta Api', transport.keretaApi],
              ['Motobot/Feri', transport.feri],
              ['Kapal Terbang', 0],
              ['Lain-lain', transport.lainLain],
            ] as const).map(([label, v]) => (
              <tr key={label}>
                <td><div className="baris-titik">{label} [Resit<Titik />]</div></td>
                <td className="c">RM</td>
                <td className="r">{nilai(v)}</td>
              </tr>
            ))}
            <tr><td className="r b">Jumlah Tambang Pengangkutan Awam</td><td className="c b">RM</td><td className="r">{rm(transportTotal)}</td></tr>
            <tr className="jumlah-baris"><td className="r b">JUMLAH (C – KEMUDAHAN PENGANGKUTAN)</td><td className="c b">RM</td><td className="r b">{rm(sectionC)}</td></tr>
          </tbody>
        </table>
        <div className="nota">Sila tambah ruangan jika tidak mencukupi</div>

        <table className="seksyen wang">
          <colgroup><col /><col style={{ width: '7%' }} /><col style={{ width: '11%' }} /></colgroup>
          <tbody>
            <tr><th className="band biru" colSpan={3}>D - KEMUDAHAN LAIN</th></tr>
            <tr><th colSpan={3} className="putih">ELAUN BANTUAN GAJI PEMANDU</th></tr>
            {[
              '☐ RM300.00',
              '☐ RM250.00',
              '☐ (............................ km x RM0.20) [maksimum RM200.00 sebulan]',
              '☐ (............................ km x RM0.15) [maksimum RM160.00 sebulan]',
            ].map((t, i) => (
              <tr key={t}><td className="pilihan">{t}</td><td className="c">RM</td>{i === 0 && <td rowSpan={4} />}</tr>
            ))}
            <tr><td className="r b">Jumlah</td><td className="c b">RM</td><td className="c b">0.00</td></tr>
            <tr><th colSpan={3} className="putih">ELAUN HIDUP PEMANDU</th></tr>
            {[
              '☐ Semenanjung Malaysia : .................. malam x RM30.00',
              '☐ Sabah/Sarawak/Labuan : .................. malam x RM40.00',
              '☐ Singapura/Brunei : .................. malam x RM45.00',
            ].map((t, i) => (
              <tr key={t}><td className="pilihan">{t}</td><td className="c">RM</td>{i === 0 && <td rowSpan={3} />}</tr>
            ))}
            <tr><td className="r b">Jumlah</td><td className="c b">RM</td><td className="c">0.00</td></tr>
            <tr><th colSpan={3} className="putih">BELANJA PELBAGAI</th></tr>
            {([
              ['Komunikasi [Resit', m('telefon')],
              ['Dokumentasi [Resit', m('pos')],
              ['Dobi [Resit', m('dobi')],
              ['Caj Senjata Api [ Resit', 0],
              ['Lebihan Bagasi / Pembungkusan [ Resit', m('lebihanBagasi')],
              ['Tempat Letak Kereta [Resit/Penyata Touch&Go/Lain-lain', m('parking')],
              // Tiada ruangan khusus dalam borang; hanya dipaparkan jika diisi
              ...(m('airportTax') > 0 ? [['Cukai Lapangan Terbang [Resit', m('airportTax')] as const] : []),
            ] as ReadonlyArray<readonly [string, number]>).map(([label, v]) => (
              <tr key={label}>
                <td><div className="baris-titik">{label}<Titik /></div></td>
                <td className="c">RM</td>
                <td className="r">{nilai(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* D (SAMBUNGAN), JUMLAH KESELURUHAN, PENGAKUAN */}
      <div className="muka">
        <Kepala />
        <table className="wang">
          <colgroup><col /><col style={{ width: '9%' }} /><col style={{ width: '15%' }} /></colgroup>
          <tbody>
            {([
              ['Tol [Resit/Penyata Touch&Go/RFID/Lain-lain:', jumlahTol],
              ['Tambang feri (RORO) [ Resit', 0],
              ['Bayaran berkaitan kesihatan [Resit', m('saringan')],
              ['Kemasukan ke Premis/Kawasan [Resit', m('kemasukanPremis')],
              ['Bayaran Passport [Resit', 0],
            ] as const).map(([label, v]) => (
              <tr key={label}>
                <td><div className="baris-titik">{label}<Titik />]</div></td>
                <td className="c b">RM</td>
                <td className="c">{nilai(v)}</td>
              </tr>
            ))}
            <tr><td className="r b">Jumlah Belanja Pelbagai</td><td className="c b">RM</td><td className="c b">{rm(miscTotal)}</td></tr>
          </tbody>
        </table>
        <table className="sambung">
          <tbody>
            <tr><th colSpan={2} className="putih">ELAUN GANTIAN TETAP</th></tr>
            <tr><th className="separuh putih">Bermalam</th><th className="separuh putih">Tidak Bermalam</th></tr>
            <tr>
              <td className="gantian">
                <div>2/3 x [ RM <Kotak /> (Elaun Makan) + RM <Kotak /> (Elaun Lojing)] x</div>
                <div><Kotak /> hari = RM <Kotak>0.00</Kotak></div>
              </td>
              <td className="gantian">
                <div>2/3 x [RM <Kotak /> (Elaun Harian) x <Kotak /> hari</div>
                <div>.= RM <Kotak>0.00</Kotak></div>
              </td>
            </tr>
            <tr>
              <td className="jumlah-penginapan"><b>Jumlah Elaun Gantian Tetap</b><b>RM0.00</b></td>
              <td className="jumlah-penginapan"><b>Jumlah Elaun Gantian Tetap</b><b>RM0.00</b></td>
            </tr>
            <tr><td colSpan={2} className="r b jumlah-seksyen">JUMLAH (D – KEMUDAHAN LAIN)<span>RM{rm(miscTotal)}</span></td></tr>
            <tr><td colSpan={2} className="r b jumlah-seksyen keseluruhan">JUMLAH KESELURUHAN TUNTUTAN (A + B + C + D)<span>RM{rm(grandTotal)}</span></td></tr>
          </tbody>
        </table>
        <div className="nota">Sila tambah ruangan jika tidak mencukupi.</div>

        <table className="seksyen pengakuan">
          <tbody>
            <tr><th className="putih">PENGAKUAN</th></tr>
            <tr>
              <td>
                <div>Saya mengaku bahawa:</div>
                <p>(a) perjalanan pada tarikh-tarikh tersebut adalah benar dan telah dibuat atas urusan rasmi;</p>
                <p>(b) tuntutan ini dibuat mengikut kadar dan syarat seperti yang dinyatakan di bawah peraturan bertugas rasmi yang berkuat kuasa dan/atau peraturan berkursus yang berkuat kuasa;</p>
                <p>(c) perbelanjaan yang tidak disokong dengan resit berjumlah sebanyak RM <Kotak /> telah sebenarnya dilakukan dan dibayar oleh saya;</p>
                <p>(d) perbelanjaan yang disokong dengan resit bukan atas nama saya berjumlah sebanyak RM <Kotak /> telah sebenarnya dilakukan dan dibayar bagi pihak saya atas urusan rasmi dan tuntutan adalah berdasarkan kelayakan saya;</p>
                <p>(e) semua butiran yang dinyatakan di atas adalah tepat dan benar dan saya bertanggungjawab terhadap semua maklumat yang dinyatakan; dan</p>
                <p>(f) sekiranya saya mengemukakan tuntutan palsu, saya boleh dikenakan tindakan di bawah seksyen 18, Akta Suruhanjaya Pencegahan Rasuah Malaysia 2009 [Akta 694] (Kesalahan dengan maksud untuk memperdayakan prinsipal oleh ejen) dan tindakan tatatertib di bawah Peraturan-Peraturan Pegawai Awam (Kelakuan dan Tatatertib) 1993 [P.U.(A) 395/1993].</p>
                <div className="tandatangan">
                  <span>Tarikh: ...........................</span>
                  <span className="c">-----------------------------<br />(Tandatangan Pemohon)</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* PENGESAHAN & PENDAHULUAN DIRI */}
      <div className="muka">
        <Kepala />
        <table className="pengesahan">
          <colgroup><col style={{ width: '70%' }} /><col style={{ width: '30%' }} /></colgroup>
          <tbody>
            <tr><th colSpan={2} className="putih">PENGESAHAN</th></tr>
            <tr><td colSpan={2} className="c">Berdasarkan pengakuan yang dinyatakan oleh pegawai yang memohon, disahkan bahawa perjalanan tersebut telah dilaksanakan atas urusan rasmi dan kelayakan tuntutan pegawai mematuhi peraturan kewangan yang berkuat kuasa.</td></tr>
            <tr><td className="mid tarikh-sah">Tarikh: ...........................</td><td className="bawah">-----------------------------<br />(Tandatangan)</td></tr>
            <tr><td rowSpan={2} /><td className="bawah">-----------------------------<br />(Nama)</td></tr>
            <tr><td className="bawah">-----------------------------<br />(Jawatan)<br />b.p. Ketua Setiausaha/<br />Pegawai Pengawal</td></tr>
          </tbody>
        </table>
        <table className="sambung wang">
          <colgroup><col /><col style={{ width: '20%' }} /></colgroup>
          <tbody>
            <tr><th colSpan={2} className="putih">PENDAHULUAN DIRI (JIKA ADA)</th></tr>
            <tr><td>Pendahuluan Diri diberi</td><td>RM {advance > 0 ? rm(advance) : ''}</td></tr>
            <tr><td>Tolak: Tuntutan sekarang</td><td>RM {advance > 0 ? rm(grandTotal) : ''}</td></tr>
            <tr><td className="b">Baki dituntut/Baki dibayar balik</td><td className="b">RM {advance > 0 ? rm(grandTotal - advance) : ''}</td></tr>
          </tbody>
        </table>
        <div className="catatan">
          <p>Catatan:</p>
          <p>- Tuntutan perjalanan boleh dilaksanakan melalui Sistem Pengurusan Maklumat Sumber Manusia (HRMIS) tertakluk kepada arahan yang ditetapkan dari semasa ke semasa.</p>
        </div>
      </div>
    </div>
  );
};

export default LampiranD;
