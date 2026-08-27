"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "./db";
import { clearSession, loginWithPassword, requireRole, requireUser } from "./auth";
import { roleHome } from "./labels";

export async function loginAction(_prev: { error?: string } | null, formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");
  const result = await loginWithPassword(email, password);
  if (!("ok" in result)) return { error: result.error };
  const home = roleHome[result.role] ?? "/giris";
  redirect(next || home);
}

export async function selectSiteAction(formData: FormData) {
  const user = await requireUser();
  const siteId = String(formData.get("siteId") ?? "");
  if (!siteId || !user.organizationId) return;
  const allowed = await db.site.findFirst({
    where: { id: siteId, organizationId: user.organizationId },
  });
  if (!allowed) return;
  const store = await cookies();
  store.set("avlu_site", siteId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/yonetim");
}

export async function logoutAction() {
  await clearSession();
  const store = await cookies();
  store.delete("avlu_site");
  redirect("/giris");
}

export async function payChargeAction(formData: FormData) {
  const user = await requireRole(["resident", "manager"]);
  const chargeId = String(formData.get("chargeId") ?? "");
  const charge = await db.charge.findUnique({ where: { id: chargeId } });
  if (!charge) return;
  const remaining = charge.amountKurus + charge.lateKurus - charge.paidKurus;
  if (remaining <= 0) return;
  await db.$transaction([
    db.payment.create({
      data: {
        siteId: charge.siteId,
        chargeId: charge.id,
        amountKurus: remaining,
        method: "card",
        channel: "Avlu Pay",
        reference: `PAY-${Date.now()}`,
        paidAt: new Date(),
        note: `${user.name} ödedi`,
      },
    }),
    db.charge.update({
      where: { id: charge.id },
      data: { paidKurus: charge.amountKurus + charge.lateKurus, status: "paid", lateKurus: charge.lateKurus },
    }),
  ]);
  revalidatePath("/sakin");
  revalidatePath("/sakin/aidat");
  revalidatePath("/yonetim/aidat");
}

export async function createWorkOrderAction(formData: FormData) {
  const user = await requireUser();
  const siteId = user.siteId;
  if (!siteId) return;
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "genel");
  const location = String(formData.get("location") ?? "");
  const priority = String(formData.get("priority") ?? "normal");
  if (!title || !description) return;
  const count = await db.workOrder.count({ where: { siteId } });
  await db.workOrder.create({
    data: {
      siteId,
      code: `ISL-${200 + count}`,
      title,
      description,
      category,
      location,
      priority,
      status: "open",
      requesterId: user.personId,
    },
  });
  revalidatePath("/sakin/talepler");
  revalidatePath("/yonetim/talepler");
  revalidatePath("/saha");
  redirect(user.role === "resident" ? "/sakin/talepler" : "/yonetim/talepler");
}

export async function updateWorkOrderAction(formData: FormData) {
  await requireRole(["manager", "field", "security"]);
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const assigneeName = String(formData.get("assigneeName") ?? "") || undefined;
  await db.workOrder.update({
    where: { id },
    data: { status, assigneeName, updatedAt: new Date() },
  });
  revalidatePath("/yonetim/talepler");
  revalidatePath("/saha");
}

export async function createReservationAction(formData: FormData) {
  const user = await requireRole(["resident", "manager"]);
  const amenityId = String(formData.get("amenityId") ?? "");
  const startsAt = String(formData.get("startsAt") ?? "");
  const note = String(formData.get("note") ?? "");
  const amenity = await db.amenity.findUnique({ where: { id: amenityId } });
  if (!amenity || !startsAt) return;
  const start = new Date(startsAt);
  const end = new Date(start.getTime() + amenity.slotMinutes * 60 * 1000);
  const occupancy = user.personId
    ? await db.occupancy.findFirst({
        where: { personId: user.personId },
        include: { unit: { include: { block: true } } },
      })
    : null;
  const unitLabel = occupancy ? `${occupancy.unit.block.name}-${occupancy.unit.number}` : "Yönetim";
  const needsApproval = amenity.kind === "misafirhane";
  await db.reservation.create({
    data: {
      amenityId,
      unitLabel,
      personName: user.name,
      startsAt: start,
      endsAt: end,
      status: needsApproval ? "pending" : "confirmed",
      note: note || null,
    },
  });
  revalidatePath("/sakin/rezervasyon");
  revalidatePath("/yonetim/rezervasyon");
  redirect("/sakin/rezervasyon");
}

export async function decideReservationAction(formData: FormData) {
  await requireRole(["manager"]);
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  await db.reservation.update({ where: { id }, data: { status } });
  revalidatePath("/yonetim/rezervasyon");
}

export async function inviteVisitorAction(formData: FormData) {
  const user = await requireRole(["resident", "security", "manager"]);
  const siteId = user.siteId;
  if (!siteId) return;
  const name = String(formData.get("name") ?? "").trim();
  const purpose = String(formData.get("purpose") ?? "Misafir");
  const plate = String(formData.get("plate") ?? "") || null;
  if (!name) return;
  const occupancy = user.personId
    ? await db.occupancy.findFirst({ where: { personId: user.personId } })
    : await db.unit.findFirst({ where: { siteId } });
  const unitId = occupancy && "unitId" in occupancy ? occupancy.unitId : occupancy && "id" in occupancy ? occupancy.id : null;
  if (!unitId) return;
  await db.visitor.create({
    data: {
      siteId,
      unitId,
      name,
      hostName: user.name,
      purpose,
      plate,
      status: "expected",
      expectedAt: new Date(),
    },
  });
  revalidatePath("/sakin");
  revalidatePath("/guvenlik");
  revalidatePath("/yonetim/ziyaretci");
}

export async function visitorGateAction(formData: FormData) {
  await requireRole(["security", "manager"]);
  const id = String(formData.get("id") ?? "");
  const action = String(formData.get("action") ?? "");
  if (action === "enter") {
    await db.visitor.update({
      where: { id },
      data: { status: "inside", enteredAt: new Date() },
    });
  } else if (action === "leave") {
    await db.visitor.update({
      where: { id },
      data: { status: "left", leftAt: new Date() },
    });
  }
  revalidatePath("/guvenlik");
  revalidatePath("/yonetim/ziyaretci");
}

export async function parcelAction(formData: FormData) {
  const user = await requireRole(["security", "manager", "resident"]);
  const id = String(formData.get("id") ?? "");
  const action = String(formData.get("action") ?? "");
  if (action === "notify") {
    await db.parcel.update({ where: { id }, data: { status: "notified" } });
  } else if (action === "deliver") {
    await db.parcel.update({ where: { id }, data: { status: "delivered", deliveredAt: new Date() } });
  } else if (action === "receive") {
    const siteId = user.siteId;
    if (!siteId) return;
    const unitId = String(formData.get("unitId") ?? "");
    const carrier = String(formData.get("carrier") ?? "Kargo");
    const recipient = String(formData.get("recipient") ?? "");
    const trackingNo = String(formData.get("trackingNo") ?? "") || null;
    if (!unitId || !recipient) return;
    await db.parcel.create({
      data: {
        siteId,
        unitId,
        carrier,
        trackingNo,
        recipient,
        status: "at_gate",
        arrivedAt: new Date(),
      },
    });
  }
  revalidatePath("/guvenlik");
  revalidatePath("/sakin/kargo");
  revalidatePath("/yonetim/kargo");
}

export async function voteSurveyAction(formData: FormData) {
  await requireRole(["resident", "manager"]);
  const optionId = String(formData.get("optionId") ?? "");
  await db.surveyOption.update({
    where: { id: optionId },
    data: { votes: { increment: 1 } },
  });
  revalidatePath("/sakin/anketler");
  revalidatePath("/yonetim/anketler");
}

export async function createAnnouncementAction(formData: FormData) {
  const user = await requireRole(["manager"]);
  if (!user.siteId) return;
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const audience = String(formData.get("audience") ?? "all");
  if (!title || !body) return;
  await db.announcement.create({
    data: { siteId: user.siteId, title, body, audience, pinned: false },
  });
  revalidatePath("/yonetim/duyurular");
  revalidatePath("/sakin/duyurular");
}

export async function patrolCheckAction(formData: FormData) {
  await requireRole(["security", "field", "manager"]);
  const id = String(formData.get("id") ?? "");
  await db.patrolCheck.update({
    where: { id },
    data: { checkedAt: new Date(), ok: true },
  });
  revalidatePath("/guvenlik");
  revalidatePath("/saha");
  revalidatePath("/yonetim/tur");
}

export async function createListingAction(formData: FormData) {
  const user = await requireRole(["resident"]);
  if (!user.siteId) return;
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const kind = String(formData.get("kind") ?? "ikinci-el");
  if (!title || !body) return;
  const occupancy = user.personId
    ? await db.occupancy.findFirst({
        where: { personId: user.personId },
        include: { unit: { include: { block: true } } },
      })
    : null;
  await db.listing.create({
    data: {
      siteId: user.siteId,
      title,
      body,
      kind,
      author: user.name,
      unitLabel: occupancy ? `${occupancy.unit.block.name}-${occupancy.unit.number}` : "—",
    },
  });
  revalidatePath("/sakin/komsular");
}

export async function createCampaignAction(formData: FormData) {
  const user = await requireRole(["manager"]);
  if (!user.siteId) return;
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const channel = String(formData.get("channel") ?? "sms");
  if (!title || !body) return;
  const recipients = await db.occupancy.count({
    where: { unit: { siteId: user.siteId }, isPrimary: true, endDate: null },
  });
  await db.campaign.create({
    data: {
      siteId: user.siteId,
      channel,
      title,
      body,
      recipients,
      status: "sent",
      sentAt: new Date(),
    },
  });
  revalidatePath("/yonetim/iletisim");
}
