import React, { useState } from 'react';
import { Ticket, Clipboard, Printer, FileDown, PlusCircle, Check, Loader2, Sparkles, Clock, HardDrive, ShoppingBag } from 'lucide-react';
import { Voucher } from '../types';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';

interface VouchersViewProps {
  vouchers: Voucher[];
  onGenerateVouchers: (count: number, duration: string, quota: string, price: number, profile: string) => void;
  onClearUsed: () => void;
  isLoading: boolean;
}

export default function VouchersView({
  vouchers,
  onGenerateVouchers,
  onClearUsed,
  isLoading,
}: VouchersViewProps) {
  // Generator form inputs
  const [jumlah, setJumlah] = useState<number>(8);
  const [durasi, setDurasi] = useState<string>('1h');
  const [kuota, setKuota] = useState<string>('500MB');
  const [customKuota, setCustomKuota] = useState<string>('');
  const [harga, setHarga] = useState<number>(2000);
  const [profileName, setProfileName] = useState<string>('1_Hour_Member');

  const [localGenerating, setLocalGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Synchronize duration and profile with smart defaults
  const handleDurationChange = (dur: string) => {
    setDurasi(dur);
    if (dur === '1h') {
      setKuota('500MB');
      setHarga(2000);
      setProfileName('1_Hour_Member');
    } else if (dur === '1d') {
      setKuota('2GB');
      setHarga(5000);
      setProfileName('1_Day_Quota');
    } else if (dur === '1w') {
      setKuota('10GB');
      setHarga(25000);
      setProfileName('Vip_Unlimited');
    } else if (dur === '1m') {
      setKuota('Unlimited');
      setHarga(85000);
      setProfileName('Premium_Unlimited');
    }
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (jumlah < 1 || jumlah > 50) {
      toast.error('Jumlah voucher harus antara 1 sampai 50');
      return;
    }

    setLocalGenerating(true);
    // Simulate MikroTik API communication delay 800ms
    setTimeout(() => {
      const finalQuota = kuota === 'custom' ? (customKuota ? customKuota : 'Unlimited') : kuota;
      onGenerateVouchers(jumlah, durasi, finalQuota, harga, profileName);
      setLocalGenerating(false);
    }, 8500); // Emulating a slightly longer delay for maximum realistic feel
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success(`Voucher ${text} disalin ke clipboard!`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Convert ticket duration code to Indonesian translation
  const getDurationLabel = (dur: string) => {
    switch (dur) {
      case '1h': return '1 Jam';
      case '1d': return '1 Hari';
      case '1w': return '1 Minggu';
      case '1m': return '1 Bulan';
      default: return dur;
    }
  };

  // Export to PDF using jsPDF
  const exportPDF = () => {
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
    });

    // Page width is 210mm, height is 297mm
    const margin = 10;
    const itemWidth = 59; // roughly 3 per row on A4 (180mm width total)
    const itemHeight = 35; // height per ticket card
    const gapX = 4;
    const gapY = 4;

    let x = margin;
    let y = margin + 15;

    // Add document title
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text('TICKET VOUCHER NEXUS HOTSPOT', margin, margin + 4);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`, margin, margin + 9);
    doc.line(margin, margin + 11, 200, margin + 11);

    // Limit to printable vouchers
    const activeVouchers = vouchers.filter(v => !v.isUsed);

    if (activeVouchers.length === 0) {
      toast.error('Tidak ada tiket baru yang belum digunakan untuk diekspor!');
      return;
    }

    activeVouchers.forEach((v, index) => {
      // Check if page limit reached (we can fit roughly 7 rows of 3 = 21 tickets per page)
      if (y + itemHeight > 280) {
        doc.addPage();
        y = margin;
        x = margin;
      }

      // Draw ticket outer boundary
      doc.setFillColor(248, 250, 252); // soft slate
      doc.roundedRect(x, y, itemWidth, itemHeight, 2, 2, 'F');
      doc.setDrawColor(203, 213, 225); // slate-300
      doc.setLineWidth(0.3);
      doc.roundedRect(x, y, itemWidth, itemHeight, 2, 2, 'D');

      // Draw ticket Header banner
      doc.setFillColor(15, 23, 42); // deep slate
      doc.rect(x + 1, y + 1, itemWidth - 2, 7, 'F');
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text('NEXUS HOTSPOT', x + 3, y + 5.5);

      // Price Tag indicator inside header
      doc.setFontSize(7);
      doc.text(`Rp ${v.price.toLocaleString('id-ID')}`, x + itemWidth - 15, y + 5.5);

      // Ticket Credentials & Details
      doc.setTextColor(15, 23, 42);
      // Code credentials
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(v.code, x + itemWidth / 2 - doc.getTextWidth(v.code) / 2, y + 17);

      // Details block
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(`Durasi: ${getDurationLabel(v.duration)}`, x + 4, y + 23);
      
      const quotaStr = `Kuota: ${v.limitString || 'Tanpa Batas'}`;
      doc.text(quotaStr, x + 4, y + 27);
      
      doc.setFont('Helvetica', 'italic');
      doc.setFontSize(6);
      doc.text('Hubungkan SSID => Masukkan Kode.', x + 4, y + 32);

      // Calculate next coordinates grid position
      x += itemWidth + gapX;
      if (x + itemWidth > 200) {
        x = margin;
        y += itemHeight + gapY;
      }
    });

    doc.save('vouchers-nexus-hotspot.pdf');
    toast.success('File PDF berhasil digenerate dan didownload!');
  };

  // Simple browser trigger window print for print styles
  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 id="vouchers-title" className="text-2xl font-bold text-white tracking-tight">
            Voucher Generator
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Buat akun hotspot secara massal, cetak, atau simpan ke dalam bentuk PDF untuk dipasarkan
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportPDF}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded-xl text-xs transition-all border border-sky-400/25 shadow-lg shadow-sky-500/10 cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download PDF (A4)
          </button>
          <button
            onClick={triggerPrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs transition-all border border-slate-700 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak Voucher
          </button>
          <button
            onClick={onClearUsed}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/20 font-semibold rounded-xl text-xs transition-all cursor-pointer"
          >
            Hapus Voucher Bekas
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Generator Form Panel */}
        <div className="lg:col-span-1 bg-slate-800/40 backdrop-blur-md border border-slate-700/50 p-6 rounded-2xl h-fit">
          <div className="flex items-center gap-2 mb-6 text-white font-bold text-lg">
            <PlusCircle className="w-5 h-5 text-sky-400" />
            <h3>Buat Batch Voucher</h3>
          </div>

          <form onSubmit={handleGenerate} className="space-y-5">
            {/* Input 1: Count */}
            <div className="space-y-2">
              <label className="text-xs text-slate-400 uppercase font-bold tracking-wider">
                Jumlah Voucher (1 - 50)
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={jumlah}
                onChange={(e) => setJumlah(parseInt(e.target.value) || 1)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-sky-500 transition-all font-semibold"
              />
            </div>

            {/* Input 2: Duration Selector */}
            <div className="space-y-2">
              <label className="text-xs text-slate-400 uppercase font-bold tracking-wider">
                Durasi Paket Hotspot
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { code: '1h', text: '1 Jam' },
                  { code: '1d', text: '1 Hari' },
                  { code: '1w', text: '1 Minggu' },
                  { code: '1m', text: '1 Bulan' },
                ].map((d) => (
                  <button
                    key={d.code}
                    type="button"
                    onClick={() => handleDurationChange(d.code)}
                    className={`py-2 px-1 text-center rounded-xl text-xs font-semibold cursor-pointer border transition-all ${
                      durasi === d.code
                        ? 'bg-sky-500 text-white border-sky-400 shadow-md shadow-sky-500/10'
                        : 'bg-slate-900/50 text-slate-400 border-slate-750 hover:bg-slate-900 hover:text-slate-200'
                    }`}
                  >
                    {d.text}
                  </button>
                ))}
              </div>
            </div>

            {/* Input 3: Quota Limit Preset */}
            <div className="space-y-2">
              <label className="text-xs text-slate-400 uppercase font-bold tracking-wider">
                Batas Kuota Data
              </label>
              <select
                value={kuota === 'Unlimited' || kuota === '500MB' || kuota === '2GB' || kuota === '10GB' ? kuota : 'custom'}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'custom') {
                    setKuota('custom');
                    setCustomKuota('5GB');
                  } else {
                    setKuota(val);
                  }
                }}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-2.5 px-4 text-white hover:text-slate-300 text-sm focus:border-sky-500 focus:outline-none cursor-pointer"
              >
                <option value="500MB" className="bg-slate-800">500 MB (Hemat)</option>
                <option value="2GB" className="bg-slate-800">2 GB (Standar)</option>
                <option value="10GB" className="bg-slate-800">10 GB (Premium)</option>
                <option value="Unlimited" className="bg-slate-800">Unlimited (Bebas Kuota)</option>
                <option value="custom" className="bg-slate-800">Custom Limit Size</option>
              </select>

              {kuota === 'custom' && (
                <input
                  type="text"
                  placeholder="Contoh: 1.5GB, 100MB, 20GB..."
                  value={customKuota}
                  onChange={(e) => setCustomKuota(e.target.value)}
                  className="w-full mt-2 bg-slate-800 border border-slate-750 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-sky-500 font-semibold"
                />
              )}
            </div>

            {/* Pricing Tag Setup */}
            <div className="space-y-2">
              <label className="text-xs text-slate-400 uppercase font-bold tracking-wider">
                Harga Jual Voucher (Rp)
              </label>
              <input
                type="number"
                value={harga}
                onChange={(e) => setHarga(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-sky-500 font-semibold"
              />
            </div>

            {/* Router Profile Match Info */}
            <div className="space-y-1.5 bg-slate-900/40 border border-slate-700/50 p-3 rounded-xl">
              <span className="text-[10px] text-slate-500 uppercase font-bold">MikroTik User Profile target:</span>
              <p className="font-mono text-xs text-orange-400 font-semibold">{profileName}</p>
            </div>

            {/* Action generate trigger */}
            <button
              type="submit"
              disabled={localGenerating}
              className="w-full py-3 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-sky-500/20 flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {localGenerating ? (
                <>
                  <Loader2 className="w-4.5 h-4.5 animate-spin" />
                  Mengirim API Command... (8.5s)
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-sky-200" />
                  Generate Akun Voucher
                </>
              )}
            </button>
          </form>
        </div>

        {/* Generated vouchers Grid list rendering */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-800/20 border border-slate-700/50 p-4 rounded-xl flex items-center justify-between">
            <h3 className="text-white font-bold text-sm">
              Database Voucher Nexus ({vouchers.length} Terdaftar)
            </h3>
            <span className="text-slate-450 text-xs">
              Maksimal 50 voucher ditampilkan
            </span>
          </div>

          {/* Micro loading skeleton simulation */}
          {localGenerating ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div key={idx} className="bg-slate-800/20 border border-slate-700/40 p-4 rounded-2xl h-32 animate-pulse space-y-3">
                  <div className="h-4 bg-slate-700 rounded w-2/3"></div>
                  <div className="h-6 bg-slate-700 rounded w-1/2 mx-auto"></div>
                  <div className="h-3 bg-slate-700 rounded w-5/6"></div>
                </div>
              ))}
            </div>
          ) : vouchers.length === 0 ? (
            <div className="bg-slate-800/20 border border-slate-700/40 text-center py-16 rounded-2xl">
              <Ticket className="w-12 h-12 text-slate-600 mx-auto opacity-30 mb-4" />
              <p className="text-slate-400 font-semibold">Belum Ada Voucher Terdaftar</p>
              <p className="text-slate-500 text-xs mt-1">Gunakan formulir di kiri untuk memformulasikan hotspot baru.</p>
            </div>
          ) : (
            <div id="vouchers-print-area" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {vouchers.map((voucher) => (
                <div
                  key={voucher.id}
                  className={`relative overflow-hidden bg-slate-800 border-2 rounded-2xl p-4 transition-all duration-200 hover:shadow-lg ${
                    voucher.isUsed
                      ? 'border-slate-750 opacity-55'
                      : 'border-slate-700 hover:border-sky-500/30'
                  }`}
                >
                  {/* Decorative badge corner */}
                  {voucher.isUsed && (
                    <div className="absolute top-2 right-2 bg-slate-900 border border-slate-700 text-slate-500 text-[9px] px-2 py-0.5 rounded-full font-bold">
                      EXPIRED / TERPAKAI
                    </div>
                  )}

                  {/* Voucher Card Header */}
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-white font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                        NEXUS HOTSPOT
                      </h4>
                      <span className="text-[10px] text-slate-400 mt-0.5 inline-block font-mono bg-slate-900/60 px-2 py-0.5 rounded">
                        {voucher.profile}
                      </span>
                    </div>

                    {!voucher.isUsed && (
                      <div className="bg-emerald-500/10 text-emerald-400 text-xs font-extrabold px-2 py-1 rounded bg-slate-900 border border-emerald-500/25">
                        Rp {voucher.price.toLocaleString('id-ID')}
                      </div>
                    )}
                  </div>

                  {/* Credentials / Target Code */}
                  <div className="my-4 text-center">
                    <p className="text-[10px] text-slate-550 uppercase font-semibold">Kode Akses Login</p>
                    <div className="flex items-center justify-center gap-1.5 mt-1">
                      <span className="text-white text-xl font-extrabold font-mono tracking-widest selection:bg-sky-500">
                        {voucher.code}
                      </span>
                      {!voucher.isUsed && (
                        <button
                          onClick={() => copyToClipboard(voucher.code, voucher.id)}
                          className="p-1 rounded bg-slate-900 hover:bg-slate-700 text-slate-400 hover:text-white transition-all border border-slate-700 cursor-pointer"
                          title="Salin Kode"
                        >
                          {copiedId === voucher.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Clipboard className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Bottom features list */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 border-t border-slate-700/50 pt-2.5">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-orange-400" />
                      <span>Paket: {getDurationLabel(voucher.duration)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <HardDrive className="w-3.5 h-3.5 text-sky-400" />
                      <span>Quota: {voucher.limitString || 'Unlimited'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
