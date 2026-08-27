export const workStatus: Record<string, string> = {
  open: "Açık",
  assigned: "Atandı",
  in_progress: "Devam",
  waiting: "Beklemede",
  done: "Tamamlandı",
  cancelled: "İptal",
};

export const workPriority: Record<string, string> = {
  low: "Düşük",
  normal: "Normal",
  high: "Yüksek",
  urgent: "Acil",
};

export const chargeStatus: Record<string, string> = {
  open: "Açık",
  partial: "Kısmi",
  paid: "Ödendi",
  overdue: "Gecikmiş",
  written_off: "Silindi",
};

export const reservationStatus: Record<string, string> = {
  pending: "Onay bekliyor",
  confirmed: "Onaylı",
  cancelled: "İptal",
  used: "Kullanıldı",
};

export const parcelStatus: Record<string, string> = {
  at_gate: "Kapıda",
  notified: "Bildirim gitti",
  delivered: "Teslim",
  returned: "İade",
};

export const visitorStatus: Record<string, string> = {
  expected: "Bekleniyor",
  inside: "İçeride",
  left: "Çıktı",
  denied: "Red",
};

export const occupancyRole: Record<string, string> = {
  owner: "Kat maliki",
  tenant: "Kiracı",
  resident: "Sakin",
};

export const channelLabel: Record<string, string> = {
  sms: "SMS",
  email: "E-posta",
  whatsapp: "WhatsApp",
  push: "Mobil bildirim",
};

export const roleHome: Record<string, string> = {
  corporate: "/kurumsal",
  manager: "/yonetim",
  auditor: "/yonetim",
  resident: "/sakin",
  security: "/guvenlik",
  field: "/saha",
};

export const roleLabel: Record<string, string> = {
  corporate: "Kurumsal yönetici",
  manager: "Site yöneticisi",
  auditor: "Denetçi",
  resident: "Konut sakini",
  security: "Güvenlik",
  field: "Saha",
};
