# Avlu

Apartman ve site yönetimi için **web odaklı, mobile-first** SaaS. Apsiyon’un pazar lideri kapsamına denk gelen operasyon katmanları (aidat, finans, CRM, iş emri, rezervasyon, kargo, ziyaretçi, sayaç, demirbaş, geçiş, tur, iletişim, kurumsal portföy) tek üründe.

## Demo

```bash
npm install
cp .env.example .env
npm run db:reset
npm run dev
```

Tarayıcı: [http://localhost:3000](http://localhost:3000)

Şifre (tüm hesaplar): `avlu123`

| Hesap | Rol |
| --- | --- |
| yonetici@avlu.app | Zeytinlik Bahçe Sitesi yöneticisi |
| sakin@avlu.app | Elif Yılmaz, B-102 |
| kurumsal@avlu.app | Mavi Bahçe Yönetim, iki site |
| guvenlik@avlu.app | Kapı |
| saha@avlu.app | Teknik saha |
| denetci@avlu.app | Denetçi |

Örnek site web’i: `/s/zeytinlik`

## Yığın

Next.js 16 App Router, Tailwind CSS 4, Prisma + SQLite, sunucu eylemleri, JWT çerezi.
