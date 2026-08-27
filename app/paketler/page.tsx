import Link from "next/link";
import { MarketingFooter, MarketingNav } from "@/components/marketing-nav";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Avlu Mavi",
    who: "Bağımsız apartman ve küçük siteler",
    price: "Daire başı",
    features: [
      "CRM, aidat, gecikme, icra kaydı",
      "İşletme projesi ve finans özeti",
      "İş takibi, duyuru, SMS/e-posta",
      "Sakin ve yönetici web",
      "Araç ve yetkilendirme",
    ],
  },
  {
    name: "Avlu Siyah",
    who: "Siteler ve rezidanslar",
    price: "Daire başı+",
    highlight: true,
    features: [
      "Mavi’deki her şey",
      "Sözleşme, demirbaş, stok",
      "Sayaç, kargo, ziyaretçi",
      "Geçiş olayları ve tur kontrol",
      "Rezervasyon ve anket",
    ],
  },
  {
    name: "Kurumsal",
    who: "Profesyonel yönetim firmaları",
    price: "Portföy",
    features: [
      "Tek ekranda çoklu site",
      "Kademeli daire fiyatlaması",
      "Satın alma / cari konsolidasyon",
      "Sınırsız kullanıcı",
      "Saha ve güvenlik rolleri",
    ],
  },
];

export default function Page() {
  return (
    <div className="flex min-h-dvh flex-col">
      <MarketingNav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-clay">Paketler</p>
        <h1 className="mt-2 font-display text-4xl text-olive">İhtiyaca göre katman.</h1>
        <p className="mt-3 max-w-xl text-ink-soft">
          Pazarın Blue / Black / Kurumsal diline denk gelen üç katman. Demo tüm Siyah + Kurumsal
          yüzeylerini açar.
        </p>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {plans.map((p) => (
            <article
              key={p.name}
              className={`rounded-[1.6rem] border p-6 ${p.highlight ? "border-clay bg-white" : "border-line bg-white/70"}`}
            >
              <h2 className="font-display text-2xl text-olive">{p.name}</h2>
              <p className="mt-1 text-sm text-ink-soft">{p.who}</p>
              <p className="mt-4 font-display text-3xl">{p.price}</p>
              <ul className="mt-5 space-y-2 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check size={16} className="mt-0.5 text-moss" />
                    {f}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <Link href="/giris" className="mt-10 inline-flex rounded-full bg-clay px-6 py-3 text-sm font-semibold text-white">
          Demoyu paket fark etmeksizin dene
        </Link>
      </main>
      <MarketingFooter />
    </div>
  );
}
