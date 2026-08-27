import { db } from "./db";
import { currentSiteId, type SessionUser } from "./auth";

export async function loadSite(user: SessionUser) {
  const siteId = await currentSiteId(user);
  if (!siteId) return null;
  return db.site.findUnique({
    where: { id: siteId },
    include: { organization: true, blocks: true },
  });
}

export async function loadResidentHome(user: SessionUser) {
  if (!user.personId) return null;
  return db.occupancy.findFirst({
    where: { personId: user.personId, isPrimary: true },
    include: {
      person: true,
      unit: {
        include: {
          block: true,
          site: true,
          charges: { orderBy: { dueDate: "desc" } },
          vehicles: true,
          parcels: { orderBy: { arrivedAt: "desc" } },
          visitors: { orderBy: { expectedAt: "desc" } },
        },
      },
    },
  });
}
