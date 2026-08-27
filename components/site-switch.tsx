"use client";

import { selectSiteAction } from "@/lib/actions";

export function SiteSwitch({
  currentId,
  sites,
}: {
  currentId: string;
  sites: { id: string; name: string }[];
}) {
  if (sites.length < 2) return null;
  return (
    <form action={selectSiteAction} className="mt-3">
      <label className="sr-only" htmlFor="site-switch">
        Site
      </label>
      <select
        id="site-switch"
        name="siteId"
        defaultValue={currentId}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="w-full rounded-lg border border-white/15 bg-white/8 px-2 py-1.5 text-xs text-paper outline-none"
      >
        {sites.map((s) => (
          <option key={s.id} value={s.id} className="text-ink">
            {s.name}
          </option>
        ))}
      </select>
    </form>
  );
}
