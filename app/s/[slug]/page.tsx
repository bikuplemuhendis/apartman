import { db } from "@/lib/db";
import { Logo } from "@/components/logo";
import { formatDate } from "@/lib/format";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await db.site.findUnique({
    where: { slug },
    include: {
      organization: true,
      announcements: { orderBy: { createdAt: "desc" }, take: 5 },
      meetings: { orderBy: { startsAt: "desc" }, take: 1 },
    },
  });
  if (!site) notFound();

  return (
    <div className="min-h-dvh court-vignette">
      <header className="border-b border-line bg-olive text-paper">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <Logo inverted />
          <p className="text-sm text-paper/70">{site.organization.name}</p>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-clay">Site web’i</p>
        <h1 className="mt-2 font-display text-4xl text-olive">{site.name}</h1>
        <p className="mt-2 text-ink-soft">
          {site.address}, {site.district} / {site.city}
        </p>
        <p className="mt-1 text-sm text-ink-soft">Yönetim {site.phone}</p>

        {site.meetings[0] ? (
          <section className="mt-8 rounded-2xl border border-line bg-white/70 p-5">
            <h2 className="font-display text-2xl">Yaklaşan genel kurul</h2>
            <p className="mt-1 text-sm">
              {site.meetings[0].title} — {formatDate(site.meetings[0].startsAt, true)}
            </p>
            <p className="text-sm text-ink-soft">{site.meetings[0].location}</p>
          </section>
        ) : null}

        <section className="mt-8">
          <h2 className="font-display text-2xl">Duyurular</h2>
          <ul className="mt-3 space-y-3">
            {site.announcements.map((a) => (
              <li key={a.id} className="rounded-2xl border border-line bg-white/70 p-4">
                <p className="text-xs text-ink-soft">{formatDate(a.createdAt)}</p>
                <p className="font-semibold">{a.title}</p>
                <p className="mt-1 text-sm text-ink-soft">{a.body}</p>
              </li>
            ))}
          </ul>
        </section>
        <Link href="/giris" className="mt-10 inline-flex rounded-full bg-clay px-5 py-2.5 text-sm font-semibold text-white">
          Avlu’ya giriş
        </Link>
      </main>
    </div>
  );
}
