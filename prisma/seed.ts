import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const K = (tryAmount: number) => Math.round(tryAmount * 100);

async function main() {
  await db.$transaction(async () => {
    // wipe in FK-safe order is handled by force-reset; this seed assumes empty db
  });

  const passwordHash = await bcrypt.hash("avlu123", 10);

  const org = await db.organization.create({
    data: {
      name: "Mavi Bahçe Yönetim A.Ş.",
      slug: "mavi-bahce",
      taxNumber: "8471234567",
      phone: "0216 555 01 20",
      email: "hello@mavibahce.yonetim",
      city: "İstanbul",
    },
  });

  const site = await db.site.create({
    data: {
      organizationId: org.id,
      name: "Zeytinlik Bahçe Sitesi",
      slug: "zeytinlik",
      kind: "site",
      address: "Zeytinlik Mah. Avlu Cad. No:12",
      district: "Çekmeköy",
      city: "İstanbul",
      yearBuilt: 2018,
      iban: "TR12 0006 4000 0011 2345 6789 01",
      atsPrefix: "908216",
      lateFeeRate: 5,
      duesMethod: "equal",
      phone: "0216 555 44 10",
    },
  });

  const site2 = await db.site.create({
    data: {
      organizationId: org.id,
      name: "Ada Koru Rezidans",
      slug: "ada-koru",
      kind: "rezidans",
      address: "Kordonboyu Mah. Sahil Sk. No:8",
      district: "Kartal",
      city: "İstanbul",
      yearBuilt: 2021,
      iban: "TR98 0006 2000 0000 1234 5678 90",
      atsPrefix: "908217",
      lateFeeRate: 5,
      duesMethod: "landShare",
      phone: "0216 555 88 30",
    },
  });

  const blockA = await db.block.create({ data: { siteId: site.id, name: "A", floors: 4 } });
  const blockB = await db.block.create({ data: { siteId: site.id, name: "B", floors: 4 } });
  const blockC = await db.block.create({ data: { siteId: site.id, name: "C", floors: 4 } });
  const blockAda = await db.block.create({ data: { siteId: site2.id, name: "Kule", floors: 8 } });

  const firstNames = [
    "Elif", "Mehmet", "Ayşe", "Can", "Zeynep", "Burak", "Deniz", "Fatma",
    "Emre", "Selin", "Hakan", "Merve", "Okan", "Pınar", "Cem", "Gül",
    "Barış", "İrem", "Tolga", "Ece", "Kerem", "Naz", "Onur", "Seda",
  ];
  const lastNames = [
    "Yılmaz", "Demir", "Kaya", "Öztürk", "Arslan", "Şahin", "Koç", "Aydın",
    "Çelik", "Aksoy", "Yıldız", "Doğan", "Özdemir", "Erdoğan", "Aslan", "Kılıç",
    "Çetin", "Kara", "Polat", "Güneş", "Acar", "Bozkurt", "Tekin", "Yavuz",
  ];

  type UnitRow = {
    id: string;
    label: string;
    blockName: string;
    number: string;
    personName: string;
    email: string | null;
    role: string;
  };

  const unitRows: UnitRow[] = [];
  const blocks = [
    { block: blockA, name: "A" },
    { block: blockB, name: "B" },
    { block: blockC, name: "C" },
  ];

  let personIdx = 0;
  for (const { block, name } of blocks) {
    for (let floor = 1; floor <= 4; floor++) {
      for (const door of [1, 2]) {
        const number = `${floor}${door === 1 ? "01" : "02"}`;
        const atsCode = `${site.atsPrefix}${name}${number}`;
        const unit = await db.unit.create({
          data: {
            siteId: site.id,
            blockId: block.id,
            number,
            floor,
            sqm: 95 + (door === 2 ? 20 : 0) + floor * 2,
            landShare: 12 + door,
            kind: "daire",
            status: personIdx === 23 ? "vacant" : "occupied",
            atsCode,
          },
        });

        if (personIdx === 23) {
          unitRows.push({
            id: unit.id,
            label: `${name}-${number}`,
            blockName: name,
            number,
            personName: "Boş daire",
            email: null,
            role: "owner",
          });
          personIdx += 1;
          continue;
        }

        const fullName = `${firstNames[personIdx % firstNames.length]} ${lastNames[personIdx % lastNames.length]}`;
        const email = `sakin${personIdx}@zeytinlik.avlu`;
        const isTenantUnit = name === "A" && number === "202";
        const person = await db.person.create({
          data: {
            fullName,
            phone: `0532 400 ${String(10 + personIdx).padStart(2, "0")} ${String(20 + personIdx).padStart(2, "0")}`,
            email,
            nationalIdMasked: `*********${String(10 + personIdx).padStart(2, "0")}`,
            kind: isTenantUnit ? "tenant" : "owner",
          },
        });

        await db.occupancy.create({
          data: {
            unitId: unit.id,
            personId: person.id,
            role: isTenantUnit ? "tenant" : "owner",
            isPrimary: true,
            startDate: new Date("2022-06-01"),
          },
        });

        if (isTenantUnit) {
          const owner = await db.person.create({
            data: {
              fullName: "Levent Karaca",
              phone: "0533 211 45 90",
              email: "levent.karaca@mail.com",
              kind: "owner",
            },
          });
          await db.occupancy.create({
            data: {
              unitId: unit.id,
              personId: owner.id,
              role: "owner",
              isPrimary: false,
              startDate: new Date("2019-01-15"),
            },
          });
        }

        unitRows.push({
          id: unit.id,
          label: `${name}-${number}`,
          blockName: name,
          number,
          personName: fullName,
          email,
          role: isTenantUnit ? "tenant" : "owner",
        });
        personIdx += 1;
      }
    }
  }

  for (let i = 1; i <= 8; i++) {
    const unit = await db.unit.create({
      data: {
        siteId: site2.id,
        blockId: blockAda.id,
        number: String(100 + i),
        floor: i,
        sqm: 140,
        landShare: 18,
        atsCode: `${site2.atsPrefix}K${100 + i}`,
      },
    });
    const person = await db.person.create({
      data: {
        fullName: `Ada Sakin ${i}`,
        phone: `0535 700 00 ${String(10 + i).padStart(2, "0")}`,
        email: `ada${i}@adakoru.avlu`,
        kind: "owner",
      },
    });
    await db.occupancy.create({
      data: {
        unitId: unit.id,
        personId: person.id,
        role: "owner",
        isPrimary: true,
        startDate: new Date("2021-09-01"),
      },
    });
    if (i === 1) {
      await db.user.create({
        data: {
          email: "ada@avlu.app",
          passwordHash,
          name: "Ada Sakin 1",
          role: "resident",
          personId: person.id,
          organizationId: org.id,
          siteId: site2.id,
          avatarHue: 200,
        },
      });
    }
  }

  const adaUnits = await db.unit.findMany({ where: { siteId: site2.id } });
  for (const unit of adaUnits) {
    const unpaid = unit.number === "108";
    const charge = await db.charge.create({
      data: {
        siteId: site2.id,
        unitId: unit.id,
        period: "2026-08",
        title: "Ağustos 2026 aidatı",
        category: "aidat",
        amountKurus: K(4800),
        paidKurus: unpaid ? 0 : K(4800),
        dueDate: new Date("2026-08-10"),
        status: unpaid ? "open" : "paid",
      },
    });
    if (!unpaid) {
      await db.payment.create({
        data: {
          siteId: site2.id,
          chargeId: charge.id,
          amountKurus: K(4800),
          method: "eft",
          channel: "İş Bankası",
          reference: `ADA-2026-08-${unit.number}`,
          paidAt: new Date("2026-08-07T11:00:00"),
        },
      });
    }
  }

  const elifUnit = unitRows.find((u) => u.label === "B-102");
  const canUnit = unitRows.find((u) => u.label === "A-202");
  const elifOcc = elifUnit
    ? await db.occupancy.findFirst({ where: { unitId: elifUnit.id, isPrimary: true }, include: { person: true } })
    : null;
  const canOcc = canUnit
    ? await db.occupancy.findFirst({ where: { unitId: canUnit.id, isPrimary: true }, include: { person: true } })
    : null;
  const elif = elifOcc?.person
    ? await db.person.update({
        where: { id: elifOcc.person.id },
        data: { fullName: "Elif Yılmaz", email: "sakin@avlu.app", phone: "0532 411 02 18", kind: "owner" },
      })
    : null;
  const can = canOcc?.person
    ? await db.person.update({
        where: { id: canOcc.person.id },
        data: { fullName: "Can Öztürk", email: "kiraci@avlu.app", phone: "0533 244 19 07", kind: "tenant" },
      })
    : null;
  if (elifUnit) elifUnit.personName = "Elif Yılmaz";
  if (canUnit) canUnit.personName = "Can Öztürk";

  const managerPerson = await db.person.create({
    data: {
      fullName: "Aylin Ersoy",
      phone: "0532 111 22 33",
      email: "yonetici@avlu.app",
      kind: "staff",
    },
  });

  const users = [
    {
      email: "kurumsal@avlu.app",
      name: "Selim Mavi",
      role: "corporate",
      siteId: null as string | null,
      hue: 150,
    },
    {
      email: "yonetici@avlu.app",
      name: "Aylin Ersoy",
      role: "manager",
      siteId: site.id,
      personId: managerPerson.id,
      hue: 90,
    },
    {
      email: "sakin@avlu.app",
      name: "Elif Yılmaz",
      role: "resident",
      siteId: site.id,
      personId: elif?.id,
      hue: 24,
    },
    {
      email: "kiraci@avlu.app",
      name: "Can Öztürk",
      role: "resident",
      siteId: site.id,
      personId: can?.id,
      hue: 200,
    },
    {
      email: "guvenlik@avlu.app",
      name: "Hasan Kurt",
      role: "security",
      siteId: site.id,
      hue: 260,
    },
    {
      email: "saha@avlu.app",
      name: "Murat Efe",
      role: "field",
      siteId: site.id,
      hue: 40,
    },
    {
      email: "denetci@avlu.app",
      name: "Nalan Işık",
      role: "auditor",
      siteId: site.id,
      hue: 320,
    },
  ];

  for (const u of users) {
    const user = await db.user.create({
      data: {
        email: u.email,
        passwordHash,
        name: u.name,
        role: u.role,
        personId: "personId" in u ? u.personId : undefined,
        organizationId: org.id,
        siteId: u.siteId,
        avatarHue: u.hue,
      },
    });
    await db.membership.create({
      data: {
        userId: user.id,
        organizationId: org.id,
        siteId: u.siteId,
        role: u.role,
      },
    });
    if (u.role === "corporate") {
      await db.membership.create({
        data: {
          userId: user.id,
          organizationId: org.id,
          siteId: site2.id,
          role: "corporate",
        },
      });
    }
  }

  const plan = await db.operatingPlan.create({
    data: {
      siteId: site.id,
      year: 2026,
      title: "2026 İşletme Projesi",
      status: "approved",
      totalKurus: K(1_872_000),
      notes: "Genel kurul 12 Ocak 2026’da kabul edildi. Dağıtım eşit pay.",
      lines: {
        create: [
          { name: "Güvenlik hizmeti", amountKurus: K(420_000), category: "güvenlik" },
          { name: "Temizlik", amountKurus: K(216_000), category: "temizlik" },
          { name: "Bahçe ve peyzaj", amountKurus: K(96_000), category: "peyzaj" },
          { name: "Asansör bakım", amountKurus: K(84_000), category: "bakım" },
          { name: "Jeneratör / elektrik", amountKurus: K(180_000), category: "enerji" },
          { name: "Su ve havuz", amountKurus: K(144_000), category: "su" },
          { name: "Sigorta", amountKurus: K(72_000), category: "sigorta" },
          { name: "Yönetim gideri", amountKurus: K(240_000), category: "yönetim" },
          { name: "Onarım fonu", amountKurus: K(180_000), category: "fon" },
          { name: "Diğer", amountKurus: K(240_000), category: "diğer" },
        ],
      },
    },
  });
  void plan;

  const periods = [
    { period: "2026-06", due: "2026-06-10", title: "Haziran 2026 aidatı" },
    { period: "2026-07", due: "2026-07-10", title: "Temmuz 2026 aidatı" },
    { period: "2026-08", due: "2026-08-10", title: "Ağustos 2026 aidatı" },
  ];

  const occupied = unitRows.filter((u) => u.personName !== "Boş daire");
  for (const unit of occupied) {
    for (const [pi, p] of periods.entries()) {
      const overdue = pi === 0 && ["A-101", "C-302", "B-201"].includes(unit.label);
      const unpaidCurrent = pi === 2 && !["A-102", "B-202", "C-101", "C-401"].includes(unit.label);
      const paid = !(overdue || unpaidCurrent);
      const amount = K(3250);
      const late = overdue ? K(3250 * 0.05 * 2) : 0;
      const charge = await db.charge.create({
        data: {
          siteId: site.id,
          unitId: unit.id,
          period: p.period,
          title: p.title,
          category: "aidat",
          amountKurus: amount,
          paidKurus: paid ? amount : overdue ? K(0) : 0,
          lateKurus: late,
          dueDate: new Date(p.due),
          status: paid ? "paid" : overdue ? "overdue" : "open",
        },
      });
      if (paid) {
        await db.payment.create({
          data: {
            siteId: site.id,
            chargeId: charge.id,
            amountKurus: amount,
            method: pi === 1 ? "card" : "eft",
            channel: pi === 1 ? "Avlu Pay" : "Garanti BBVA",
            reference: `AVU-${p.period}-${unit.label}`,
            paidAt: new Date(`${p.period}-08T10:15:00`),
          },
        });
      }
    }

    if (unit.label === "B-102") {
      await db.charge.create({
        data: {
          siteId: site.id,
          unitId: unit.id,
          period: "2026-08",
          title: "Ağustos sıcak su farkı",
          category: "sayac",
          amountKurus: K(420),
          paidKurus: 0,
          dueDate: new Date("2026-08-20"),
          status: "open",
        },
      });
    }
  }

  await db.enforcementCase.createMany({
    data: [
      {
        siteId: site.id,
        unitLabel: "A-101",
        debtorName: occupied.find((u) => u.label === "A-101")?.personName ?? "Sakin",
        amountKurus: K(3250 + 325),
        stage: "ödeme emri",
        openedAt: new Date("2026-08-18"),
        note: "Haziran aidatı ödenmedi, KMK 20 gecikme işledi.",
      },
      {
        siteId: site.id,
        unitLabel: "C-302",
        debtorName: occupied.find((u) => u.label === "C-302")?.personName ?? "Sakin",
        amountKurus: K(6825),
        stage: "haciz",
        openedAt: new Date("2026-07-12"),
        note: "İki dönem aidat + gecikme tazminatı.",
      },
    ],
  });

  await db.vendor.createMany({
    data: [
      {
        organizationId: org.id,
        siteId: site.id,
        name: "Kartal Güvenlik Ltd.",
        category: "güvenlik",
        iban: "TR11 0001 5001 5800 1234 5678 90",
        phone: "0216 444 00 11",
        balanceKurus: K(35000),
      },
      {
        organizationId: org.id,
        siteId: site.id,
        name: "Pırıl Temizlik",
        category: "temizlik",
        phone: "0216 333 22 11",
        balanceKurus: K(18000),
      },
      {
        organizationId: org.id,
        siteId: site.id,
        name: "Asansör Teknik A.Ş.",
        category: "bakım",
        phone: "0212 219 00 44",
        balanceKurus: K(-4500),
      },
      {
        organizationId: org.id,
        siteId: site.id,
        name: "Yeşil Vadi Peyzaj",
        category: "peyzaj",
        balanceKurus: K(9200),
      },
    ],
  });

  await db.ledgerEntry.createMany({
    data: [
      {
        siteId: site.id,
        date: new Date("2026-08-01"),
        account: "100 Kasa",
        memo: "Devir bakiyesi",
        debitKurus: K(84200),
        voucherNo: "FŞ-2026-081",
      },
      {
        siteId: site.id,
        date: new Date("2026-08-08"),
        account: "102 Bankalar",
        memo: "Toplu aidat tahsilatı",
        debitKurus: K(126750),
        voucherNo: "FŞ-2026-088",
      },
      {
        siteId: site.id,
        date: new Date("2026-08-12"),
        account: "770 Genel yönetim",
        memo: "Güvenlik hizmet bedeli",
        debitKurus: K(35000),
        voucherNo: "FŞ-2026-092",
      },
      {
        siteId: site.id,
        date: new Date("2026-08-12"),
        account: "102 Bankalar",
        memo: "Güvenlik ödemesi",
        creditKurus: K(35000),
        voucherNo: "FŞ-2026-092",
      },
      {
        siteId: site.id,
        date: new Date("2026-08-20"),
        account: "770 Genel yönetim",
        memo: "Elektrik faturası",
        debitKurus: K(21440),
        voucherNo: "FŞ-2026-110",
      },
    ],
  });

  const workOrders = [
    {
      code: "ISL-184",
      title: "B blok 2. kat asansör titriyor",
      description: "Kabin duruşta sarsıntı yapıyor, sakinler şikayetçi.",
      category: "asansör",
      location: "B Blok asansör",
      priority: "high",
      status: "in_progress",
      assigneeName: "Murat Efe",
    },
    {
      code: "ISL-185",
      title: "A-201 musluk kaçağı",
      description: "Mutfak evye bataryası damlatıyor, alt daireye sızma riski.",
      category: "tesisat",
      location: "A-201",
      priority: "urgent",
      status: "assigned",
      assigneeName: "Murat Efe",
    },
    {
      code: "ISL-186",
      title: "Havuz kimyasal bakımı",
      description: "Haftalık klor ve pH ölçümü.",
      category: "havuz",
      location: "Açık havuz",
      priority: "normal",
      status: "open",
      assigneeName: null,
    },
    {
      code: "ISL-179",
      title: "C blok otopark aydınlatması",
      description: "3 armatür yanmıyor.",
      category: "elektrik",
      location: "C otopark",
      priority: "normal",
      status: "done",
      assigneeName: "Murat Efe",
    },
    {
      code: "ISL-190",
      title: "Çocuk parkı salıncağı gevşek",
      description: "Bağlantı cıvataları kontrol edilmeli.",
      category: "peyzaj",
      location: "İç avlu",
      priority: "high",
      status: "open",
      assigneeName: null,
    },
    {
      code: "ISL-191",
      title: "Kargo odası kilit arızası",
      description: "Kapı kapanmıyor, yedek kilit takılacak.",
      category: "güvenlik",
      location: "Giriş holü",
      priority: "normal",
      status: "waiting",
      assigneeName: "Hasan Kurt",
    },
  ];

  for (const w of workOrders) {
    await db.workOrder.create({
      data: {
        siteId: site.id,
        requesterId: elif?.id,
        dueAt: new Date("2026-08-30"),
        ...w,
      },
    });
  }

  await db.announcement.createMany({
    data: [
      {
        siteId: site.id,
        title: "Su kesintisi — 28 Ağustos",
        body: "İSKİ çalışması nedeniyle 28 Ağustos Perşembe 10:00–16:00 arası su kesintisi beklenmektedir. Depolar doldurulacaktır.",
        audience: "all",
        pinned: true,
        createdAt: new Date("2026-08-25"),
      },
      {
        siteId: site.id,
        title: "Olağan genel kurul çağrısı",
        body: "2026 yılı olağan genel kurulu 14 Eylül Pazar 14:00’te sosyal tesiste yapılacaktır. Gündem belgeleriniz Avlu’da.",
        audience: "owners",
        pinned: true,
        createdAt: new Date("2026-08-20"),
      },
      {
        siteId: site.id,
        title: "Havuz sezonu uzatıldı",
        body: "Hava şartlarına bağlı olarak açık havuz 15 Eylül’e kadar açık kalacaktır. Rezervasyon kuralı aynı.",
        audience: "all",
        createdAt: new Date("2026-08-18"),
      },
      {
        siteId: site.id,
        title: "Otopark çizgi yenileme",
        body: "31 Ağustos Pazartesi otopark B bölümü 09:00–13:00 araç alınmayacaktır.",
        audience: "all",
        createdAt: new Date("2026-08-16"),
      },
    ],
  });

  await db.campaign.createMany({
    data: [
      {
        siteId: site.id,
        channel: "sms",
        title: "Ağustos aidat hatırlatması",
        body: "Zeytinlik Bahçe Sitesi Ağustos aidatınızın son ödeme tarihi 10 Ağustos’tur. Avlu’dan ödeyebilirsiniz.",
        recipients: 23,
        status: "sent",
        sentAt: new Date("2026-08-05T09:00:00"),
      },
      {
        siteId: site.id,
        channel: "email",
        title: "Su kesintisi bildirimi",
        body: "28 Ağustos su kesintisi hk.",
        recipients: 23,
        status: "sent",
        sentAt: new Date("2026-08-25T18:00:00"),
      },
      {
        siteId: site.id,
        channel: "whatsapp",
        title: "Genel kurul daveti",
        body: "14 Eylül genel kurul.",
        recipients: 20,
        status: "draft",
      },
    ],
  });

  const pool = await db.amenity.create({
    data: {
      siteId: site.id,
      name: "Açık yüzme havuzu",
      kind: "havuz",
      capacity: 8,
      slotMinutes: 60,
      feeKurus: 0,
      rules: "Kapasite 8 kişi / saat. 16 yaş altı refakatçi ile.",
    },
  });
  const gym = await db.amenity.create({
    data: {
      siteId: site.id,
      name: "Fitness salonu",
      kind: "spor",
      capacity: 6,
      slotMinutes: 60,
      feeKurus: 0,
      rules: "Havlu zorunlu. Misafir yok.",
    },
  });
  const guest = await db.amenity.create({
    data: {
      siteId: site.id,
      name: "Misafirhane",
      kind: "misafirhane",
      capacity: 1,
      slotMinutes: 1440,
      feeKurus: K(750),
      rules: "En fazla 3 gece. Yönetim onayı gerekir.",
    },
  });
  const tennis = await db.amenity.create({
    data: {
      siteId: site.id,
      name: "Tenis kortu",
      kind: "spor",
      capacity: 4,
      slotMinutes: 60,
      feeKurus: K(50),
    },
  });

  await db.reservation.createMany({
    data: [
      {
        amenityId: pool.id,
        unitLabel: "B-102",
        personName: "Elif Yılmaz",
        startsAt: new Date("2026-08-28T11:00:00"),
        endsAt: new Date("2026-08-28T12:00:00"),
        status: "confirmed",
      },
      {
        amenityId: gym.id,
        unitLabel: "A-202",
        personName: occupied.find((u) => u.label === "A-202")?.personName ?? "Sakin",
        startsAt: new Date("2026-08-27T19:00:00"),
        endsAt: new Date("2026-08-27T20:00:00"),
        status: "confirmed",
      },
      {
        amenityId: guest.id,
        unitLabel: "C-101",
        personName: occupied.find((u) => u.label === "C-101")?.personName ?? "Sakin",
        startsAt: new Date("2026-08-30T14:00:00"),
        endsAt: new Date("2026-09-01T12:00:00"),
        status: "pending",
        note: "Anne-baba ziyareti",
      },
      {
        amenityId: tennis.id,
        unitLabel: "B-401",
        personName: occupied.find((u) => u.label === "B-401")?.personName ?? "Sakin",
        startsAt: new Date("2026-08-29T09:00:00"),
        endsAt: new Date("2026-08-29T10:00:00"),
        status: "confirmed",
      },
    ],
  });

  const b102 = occupied.find((u) => u.label === "B-102") ?? occupied[0];
  const a201 = occupied.find((u) => u.label === "A-201") ?? occupied[1];
  const c102 = occupied.find((u) => u.label === "C-102") ?? occupied[2];

  await db.parcel.createMany({
    data: [
      {
        siteId: site.id,
        unitId: b102.id,
        carrier: "Yurtiçi Kargo",
        trackingNo: "YK847120339",
        recipient: "Elif Yılmaz",
        status: "at_gate",
        arrivedAt: new Date("2026-08-27T09:40:00"),
      },
      {
        siteId: site.id,
        unitId: a201.id,
        carrier: "Trendyol Express",
        trackingNo: "TX991203",
        recipient: a201.personName,
        status: "notified",
        arrivedAt: new Date("2026-08-26T16:10:00"),
      },
      {
        siteId: site.id,
        unitId: c102.id,
        carrier: "Aras",
        recipient: c102.personName,
        status: "delivered",
        arrivedAt: new Date("2026-08-25T11:00:00"),
        deliveredAt: new Date("2026-08-25T19:20:00"),
      },
    ],
  });

  await db.visitor.createMany({
    data: [
      {
        siteId: site.id,
        unitId: b102.id,
        name: "Ayhan Yılmaz",
        hostName: "Elif Yılmaz",
        purpose: "Aile ziyareti",
        plate: "34 EF 120",
        status: "expected",
        expectedAt: new Date("2026-08-27T18:30:00"),
      },
      {
        siteId: site.id,
        unitId: a201.id,
        name: "Kombi servisi — Bosch",
        hostName: a201.personName,
        purpose: "Teknik servis",
        status: "inside",
        expectedAt: new Date("2026-08-27T10:00:00"),
        enteredAt: new Date("2026-08-27T10:12:00"),
      },
      {
        siteId: site.id,
        unitId: c102.id,
        name: "Duru Kaya",
        hostName: c102.personName,
        purpose: "Misafir",
        status: "left",
        expectedAt: new Date("2026-08-26T20:00:00"),
        enteredAt: new Date("2026-08-26T20:05:00"),
        leftAt: new Date("2026-08-26T22:40:00"),
      },
    ],
  });

  const plates = ["34 AVL 101", "34 ZYT 218", "34 CKM 007", "34 BHS 44", "34 EFE 90"];
  const elifVehicleUnit = occupied.find((u) => u.label === "B-102");
  if (elifVehicleUnit) {
    await db.vehicle.create({
      data: {
        siteId: site.id,
        unitId: elifVehicleUnit.id,
        plate: "34 AVL 102",
        brand: "Volvo XC40",
        color: "Yeşil",
        kind: "otomobil",
        stickerNo: "S-12",
        authorized: true,
      },
    });
  }
  for (const [i, unit] of occupied.slice(0, 8).entries()) {
    await db.vehicle.create({
      data: {
        siteId: site.id,
        unitId: unit.id,
        plate: plates[i] ?? `34 AV ${100 + i}`,
        brand: ["Toyota Corolla", "VW Golf", "Fiat Egea", "Renault Clio", "Tesla Y", "Honda Civic", "Ford Puma", "Hyundai i20"][i],
        color: ["Beyaz", "Gri", "Siyah", "Mavi", "Beyaz", "Kırmızı", "Gri", "Beyaz"][i],
        kind: i === 4 ? "elektrikli" : "otomobil",
        stickerNo: `S-0${i + 1}`,
        authorized: i !== 7,
      },
    });
  }

  for (const unit of occupied.slice(0, 6)) {
    const water = await db.meter.create({
      data: {
        siteId: site.id,
        unitId: unit.id,
        kind: "sıcak su",
        serial: `SS-${unit.label}`,
        location: unit.label,
      },
    });
    await db.meterReading.createMany({
      data: [
        { meterId: water.id, reading: 120.4, readAt: new Date("2026-07-01"), billedKurus: K(380) },
        { meterId: water.id, reading: 128.9, readAt: new Date("2026-08-01"), billedKurus: K(420) },
      ],
    });
  }

  await db.asset.createMany({
    data: [
      { siteId: site.id, name: "A Blok asansör", category: "asansör", location: "A", serial: "OTS-A-18", nextServiceAt: new Date("2026-09-05"), status: "ok" },
      { siteId: site.id, name: "B Blok asansör", category: "asansör", location: "B", serial: "OTS-B-18", nextServiceAt: new Date("2026-08-29"), status: "attention" },
      { siteId: site.id, name: "C Blok asansör", category: "asansör", location: "C", serial: "OTS-C-18", nextServiceAt: new Date("2026-09-05"), status: "ok" },
      { siteId: site.id, name: "Kazan dairesi — Viessmann", category: "ısıtma", location: "Bodrum", serial: "VS-2018-04", nextServiceAt: new Date("2026-10-01"), status: "ok" },
      { siteId: site.id, name: "Jeneratör 160 kVA", category: "enerji", location: "Teknik oda", nextServiceAt: new Date("2026-09-12"), status: "ok" },
      { siteId: site.id, name: "Havuz pompa seti", category: "havuz", location: "Havuz makine", nextServiceAt: new Date("2026-08-28"), status: "attention" },
      { siteId: site.id, name: "Yangın hidroforu", category: "yangın", location: "Bodrum", nextServiceAt: new Date("2026-11-01"), status: "ok" },
    ],
  });

  await db.stockItem.createMany({
    data: [
      { siteId: site.id, name: "LED armatür 18W", sku: "STK-LED-18", quantity: 14, unit: "ad", minQty: 8, location: "Depo" },
      { siteId: site.id, name: "Havuz klor tablet", sku: "STK-KLOR", quantity: 3, unit: "kg", minQty: 5, location: "Havuz odası" },
      { siteId: site.id, name: "Temizlik seti", sku: "STK-TMP", quantity: 9, unit: "adet", minQty: 4, location: "Temizlik odası" },
      { siteId: site.id, name: "Yedek kilit göbeği", sku: "STK-KILIT", quantity: 2, unit: "ad", minQty: 2, location: "Güvenlik" },
    ],
  });

  await db.contract.createMany({
    data: [
      { siteId: site.id, title: "Özel güvenlik hizmet sözleşmesi", counterparty: "Kartal Güvenlik Ltd.", kind: "hizmet", amountKurus: K(420000), startsAt: new Date("2026-01-01"), endsAt: new Date("2026-12-31"), status: "active" },
      { siteId: site.id, title: "Temizlik hizmeti", counterparty: "Pırıl Temizlik", kind: "hizmet", amountKurus: K(216000), startsAt: new Date("2026-01-01"), endsAt: new Date("2026-12-31"), status: "active" },
      { siteId: site.id, title: "Asansör bakım", counterparty: "Asansör Teknik A.Ş.", kind: "bakım", amountKurus: K(84000), startsAt: new Date("2025-09-01"), endsAt: new Date("2026-08-31"), status: "expiring" },
      { siteId: site.id, title: "A-202 kira sözleşmesi", counterparty: "Can Öztürk / Levent Karaca", kind: "kira", amountKurus: K(28000), startsAt: new Date("2024-09-01"), endsAt: new Date("2026-08-31"), status: "expiring" },
    ],
  });

  const survey1 = await db.survey.create({
    data: {
      siteId: site.id,
      title: "Avlu peyzaj yenilemesi",
      body: "İç avludaki çim alanın yerine Akdeniz bitkileri öneriliyor. Tercihiniz?",
      status: "open",
      closesAt: new Date("2026-09-05"),
      options: {
        create: [
          { label: "Mevcut çim korunsun", votes: 8 },
          { label: "Kuraklığa dayanıklı bitki", votes: 11 },
          { label: "Karışık: çim + zeytin/lavanta", votes: 4 },
        ],
      },
    },
  });
  const survey2 = await db.survey.create({
    data: {
      siteId: site.id,
      title: "Misafirhane ücret tarifesi",
      body: "2026 kış tarifesi için görüş.",
      status: "closed",
      closesAt: new Date("2026-07-15"),
      options: {
        create: [
          { label: "750 ₺ / gece kalsın", votes: 14 },
          { label: "900 ₺ / gece olsun", votes: 6 },
        ],
      },
    },
  });
  void survey1;
  void survey2;

  await db.document.createMany({
    data: [
      { siteId: site.id, title: "Yönetim planı (güncel)", category: "hukuk", sizeLabel: "1.2 MB", createdAt: new Date("2018-05-12") },
      { siteId: site.id, title: "2026 işletme projesi", category: "finans", sizeLabel: "420 KB", createdAt: new Date("2026-01-12") },
      { siteId: site.id, title: "2025 genel kurul tutanağı", category: "genel kurul", sizeLabel: "880 KB", createdAt: new Date("2025-02-02") },
      { siteId: site.id, title: "Yangın tahliye planı", category: "güvenlik", sizeLabel: "2.1 MB", createdAt: new Date("2024-11-03") },
      { siteId: site.id, title: "Sigorta poliçesi 2026", category: "sigorta", sizeLabel: "640 KB", createdAt: new Date("2026-01-08") },
    ],
  });

  await db.staffMember.createMany({
    data: [
      { siteId: site.id, name: "Hasan Kurt", role: "Güvenlik amiri", phone: "0532 600 11 22", shift: "08:00–20:00", status: "on_duty" },
      { siteId: site.id, name: "Serkan Ulu", role: "Gece güvenlik", phone: "0532 600 11 23", shift: "20:00–08:00", status: "off_duty" },
      { siteId: site.id, name: "Murat Efe", role: "Teknik saha", phone: "0532 600 30 40", shift: "08:00–17:00", status: "on_duty" },
      { siteId: site.id, name: "Hatice Nur", role: "Temizlik", phone: "0532 600 55 10", shift: "08:00–16:00", status: "on_duty" },
      { siteId: site.id, name: "Aylin Ersoy", role: "Site yöneticisi", phone: "0532 111 22 33", shift: "Mesai", status: "on_duty" },
    ],
  });

  const round = await db.patrolRound.create({
    data: {
      siteId: site.id,
      name: "Gündüz güvenlik turu",
      assignee: "Hasan Kurt",
      status: "active",
      startedAt: new Date("2026-08-27T08:00:00"),
    },
  });
  await db.patrolCheck.createMany({
    data: [
      { roundId: round.id, point: "Ana giriş / PTS", dueMinute: 0, checkedAt: new Date("2026-08-27T08:02:00"), ok: true },
      { roundId: round.id, point: "A blok bodrum", dueMinute: 20, checkedAt: new Date("2026-08-27T08:18:00"), ok: true },
      { roundId: round.id, point: "Havuz makine dairesi", dueMinute: 40, checkedAt: new Date("2026-08-27T08:41:00"), ok: true },
      { roundId: round.id, point: "C otopark", dueMinute: 55, checkedAt: null, ok: null },
      { roundId: round.id, point: "Çocuk parkı", dueMinute: 70, checkedAt: null, ok: null },
      { roundId: round.id, point: "Jeneratör odası", dueMinute: 90, checkedAt: null, ok: null },
    ],
  });

  await db.accessEvent.createMany({
    data: [
      { siteId: site.id, gate: "Ana bariyer", method: "PTS", subject: "Elif Yılmaz", plate: "34 AVL 101", result: "izin", at: new Date("2026-08-27T08:14:00") },
      { siteId: site.id, gate: "Yaya turnike", method: "kart", subject: "Can Öztürk", result: "izin", at: new Date("2026-08-27T08:22:00") },
      { siteId: site.id, gate: "Ana bariyer", method: "PTS", subject: "Bilinmeyen plaka", plate: "34 XX 999", result: "red", at: new Date("2026-08-27T09:03:00") },
      { siteId: site.id, gate: "Personel kapısı", method: "QR", subject: "Murat Efe", result: "izin", at: new Date("2026-08-27T07:50:00") },
      { siteId: site.id, gate: "Misafir bariyer", method: "kayıt", subject: "Kombi servisi — Bosch", result: "izin", at: new Date("2026-08-27T10:12:00") },
    ],
  });

  await db.listing.createMany({
    data: [
      { siteId: site.id, title: "Çocuk bisikleti, 20 jant", body: "Az kullanıldı, avluda teslim.", kind: "ikinci-el", author: "Ayşe Kaya", unitLabel: "A-201" },
      { siteId: site.id, title: "Kadıköy’e sabah yolculuk paylaşımı", body: "Hafta içi 08:10 kalkış, 2 koltuk.", kind: "yolculuk", author: "Burak Şahin", unitLabel: "B-202" },
      { siteId: site.id, title: "Kedi bakımı — 3 gün", body: "30–1 Eylül, mama bizden.", kind: "yardım", author: "Elif Yılmaz", unitLabel: "B-102" },
      { siteId: site.id, title: "Çalışma odası masası", body: "Taşınmadan dolayı.", kind: "ikinci-el", author: "Selin Aksoy", unitLabel: "C-201" },
    ],
  });

  await db.meeting.create({
    data: {
      siteId: site.id,
      title: "2026 olağan genel kurul",
      kind: "genel kurul",
      startsAt: new Date("2026-09-14T14:00:00"),
      location: "Sosyal tesis salonu",
      quorum: 24,
      status: "scheduled",
      agenda: "1. Açılış ve yoklama\n2. Yönetim kurulu faaliyet raporu\n3. Denetçi raporu\n4. Bilanço ve ibra\n5. 2027 işletme projesi\n6. Dilek ve temenniler",
    },
  });

  console.log("Avlu demo seeded.");
  console.log("Girişler:  sakin@avlu.app / yonetici@avlu.app / kurumsal@avlu.app / guvenlik@avlu.app / saha@avlu.app / denetci@avlu.app");
  console.log("Şifre: avlu123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
