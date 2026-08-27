import Link from "next/link";
import { MarketingFooter, MarketingNav } from "@/components/marketing-nav";
import { Logo } from "@/components/logo";

const modules = [
  { title: "Aidat ve tahsilat", body: "İşletme projesi, otomatik dağıtım, gecikme tazminatı, ATS kodu, kartlı ödeme ve icra takibi." },
  { title: "Muhasebe ve banka", body: "Tek düzen hesap planı, fişler, cari hesap, sanal mutabakat ve anlık raporlar." },
  { title: "CRM", body: "Kat maliki / kiracı ayrımı, daire kartı, araç, iletişim ve yetkilendirme." },
  { title: "İş ve arıza", body: "Departman, personel ve alana göre iş emri; saha uygulamasından kapatma." },
  { title: "Tesis rezervasyonu", body: "Havuz, spor, misafirhane. Kriter, onay, ücret." },
  { title: "Kargo ve ziyaretçi", body: "Kapıda teslim, bildirim, davet ve içeride/çıktı kaydı." },
  { title: "Sayaç ve demirbaş", body: "Tüketim dağıtımı, bakım periyodu, stok eşiği." },
  { title: "Geçiş ve tur", body: "PTS, kart, QR kayıtları; güvenlik tur noktaları." },
  { title: "İletişim", body: "Duyuru, SMS, e-posta, WhatsApp şablonu, anket ve genel kurul." },
];

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col court-vignette">
      <MarketingNav />
      <main>
        <section className="court-grid border-b border-line">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:py-20 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
                Toplu yaşam alanı işletim sistemi
              </p>
              <h1 className="mt-3 font-display text-[2.6rem] leading-[0.95] tracking-tight text-olive sm:text-6xl">
                Sitenizin avlusundan yönetime.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
                Avlu, apartman ve site yönetimini tek bir web ürününde toplar. Yönetici için masabaşı
                gücü, sakin ve güvenlik için cep telefonu hızı. Apsiyon’un kapsadığı aidat, finans,
                iş emri, rezervasyon, kargo, geçiş ve CRM katmanlarının modern karşılığı.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/giris"
                  className="inline-flex items-center justify-center rounded-full bg-clay px-6 py-3 text-sm font-semibold text-white hover:bg-clay-2"
                >
                  Canlı demoyu aç
                </Link>
                <Link
                  href="/ozellikler"
                  className="inline-flex items-center justify-center rounded-full border border-olive px-6 py-3 text-sm font-semibold text-olive"
                >
                  Modülleri gör
                </Link>
              </div>
              <dl className="mt-10 grid grid-cols-3 gap-3 text-olive">
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-soft">Odak</dt>
                  <dd className="font-display text-2xl">Web</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-soft">Deneyim</dt>
                  <dd className="font-display text-2xl">Mobil</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-soft">Model</dt>
                  <dd className="font-display text-2xl">SaaS</dd>
                </div>
              </dl>
            </div>
            <div className="flex justify-center">
              <div className="relative w-[280px] rounded-[2.2rem] border-[10px] border-olive bg-olive shadow-2xl">
                <div className="rounded-[1.5rem] bg-paper p-4">
                  <div className="flex items-center justify-between">
                    <Logo />
                    <span className="text-[10px] font-semibold text-ink-soft">B-102</span>
                  </div>
                  <div className="mt-4 rounded-2xl bg-olive p-4 text-paper">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-gold">Açık bakiye</p>
                    <p className="font-display text-3xl">3.250,00 ₺</p>
                    <p className="mt-1 text-xs text-paper/70">Ağustos aidatı · son 10 Ağustos</p>
                    <div className="mt-3 rounded-full bg-clay py-2 text-center text-xs font-semibold">
                      Avlu Pay ile öde
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    {["Talep aç", "Havuz", "Kargo", "Ziyaretçi"].map((x) => (
                      <div key={x} className="rounded-xl border border-line bg-white/70 px-3 py-3 font-semibold">
                        {x}
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 rounded-xl bg-paper-2 px-3 py-2 text-[11px] text-ink-soft">
                    Su kesintisi — 28 Ağustos 10:00–16:00
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-3xl tracking-tight text-olive sm:text-4xl">
            Pazar liderinin haritası, Avlu’nun avlusu.
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Yönetim firması birden fazla siteyi tek portföyde görür. Bağımsız apartman yöneticisi aynı
            ürünü tek sitede kullanır. Sakin, güvenlik ve saha kendi kapısından girer.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((m) => (
              <article key={m.title} className="rounded-2xl border border-line bg-white/65 p-5">
                <h3 className="font-display text-xl text-olive">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{m.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-line bg-olive text-paper">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">Yönetici</p>
              <h2 className="mt-2 font-display text-3xl">Masaüstünde yoğun, telefonda eksiksiz.</h2>
              <p className="mt-3 text-paper/75">
                Çok kiracılı yapı: organizasyon, site, blok, bağımsız bölüm. Roller; kurumsal, yönetici,
                denetçi, sakin, güvenlik, saha. Yetki, site sınırında durur.
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">Sakin</p>
              <h2 className="mt-2 font-display text-3xl">Native uygulama hissi, tarayıcıda.</h2>
              <p className="mt-3 text-paper/75">
                Alt gezinme, büyük dokunma alanları, aidat, talep, rezervasyon, kargo, komşuluk ilanı ve
                anket. Kurulum yok; PWA gibi duran bir web.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14">
          <div className="rounded-[2rem] border border-line bg-white/70 p-8 sm:p-10">
            <h2 className="font-display text-3xl text-olive">Demo hesapları hazır.</h2>
            <p className="mt-2 text-ink-soft">Şifre hepsinde aynı: avlu123</p>
            <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
              <li>yonetici@avlu.app — Zeytinlik Bahçe Sitesi yöneticisi</li>
              <li>sakin@avlu.app — Elif Yılmaz, B-102</li>
              <li>kurumsal@avlu.app — Mavi Bahçe Yönetim portföyü</li>
              <li>guvenlik@avlu.app — Kapı ve tur</li>
              <li>saha@avlu.app — Arıza ve demirbaş</li>
              <li>denetci@avlu.app — Mali şeffaflık</li>
            </ul>
            <Link
              href="/giris"
              className="mt-8 inline-flex rounded-full bg-clay px-6 py-3 text-sm font-semibold text-white"
            >
              Giriş yap
            </Link>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
