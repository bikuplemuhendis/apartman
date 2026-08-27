import { MarketingFooter, MarketingNav } from "@/components/marketing-nav";

const groups = [
  {
    title: "Finans",
    items: [
      "Kişi ve daire kayıtları / CRM",
      "Aidat takibi ve otomatik dağıtım",
      "İşletme projesi",
      "Gecikme tazminatı (KMK 20)",
      "İcra takibi",
      "Kart ile online tahsilat (Avlu Pay)",
      "Banka hareketleri ve eşleştirme",
      "Cari hesap / firma",
      "Muhasebe fişi, mizan görünümü",
      "Çek / senet kaydı (yol haritası alanı cari içinde)",
    ],
  },
  {
    title: "Operasyon",
    items: [
      "İş takibi ve talep yönetimi",
      "Bakım onarım / arıza",
      "Demirbaş ve bakım periyodu",
      "Stok takibi",
      "Sayaç okuma ve faturalandırma",
      "Personel vardiyası",
      "Tur kontrol sistemi",
    ],
  },
  {
    title: "Yaşam ve iletişim",
    items: [
      "Duyuru",
      "E-posta / SMS / WhatsApp gönderimi",
      "Sakin web deneyimi (mobil öncelikli)",
      "Yönetici web (mobil uyumlu)",
      "Saha ekranı",
      "Rezervasyon yönetimi",
      "Kargo takibi",
      "Ziyaretçi takibi",
      "Anket",
      "Komşuluk: ilan, yolculuk, yardım",
      "Site web sitesi (duyuru, iletişim)",
      "Genel kurul gündemi ve belgeler",
    ],
  },
  {
    title: "Güvenlik",
    items: [
      "Araç tanımlama",
      "Plaka / PTS olay kaydı",
      "Kartlı ve QR geçiş kaydı",
      "Ziyaretçi daveti",
    ],
  },
];

export default function Page() {
  return (
    <div className="flex min-h-dvh flex-col">
      <MarketingNav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-clay">Kapsam</p>
        <h1 className="mt-2 font-display text-4xl text-olive">Apsiyon özellik haritasının Avlu karşılığı</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Blue / Black paketlerdeki çekirdek ve pro modüller demo sitede çalışır veri ve rollerle
          gezilebilir. Donanım entegrasyonları (PTS kamera, M-Bus sayaç, IVR santral, CCTV) olay
          kaydı ve operatör ekranı olarak modellendi.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {groups.map((g) => (
            <section key={g.title} className="rounded-2xl border border-line bg-white/70 p-6">
              <h2 className="font-display text-2xl text-olive">{g.title}</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {g.items.map((i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-clay" />
                    {i}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
