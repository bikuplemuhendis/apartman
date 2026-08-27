import {
  Banknote,
  Bell,
  Boxes,
  Building2,
  CalendarRange,
  ClipboardList,
  FileText,
  Gauge,
  LayoutDashboard,
  Mail,
  Package,
  ParkingCircle,
  Shield,
  SquareStack,
  Users,
  Wrench,
  Vote,
  Truck,
  ScrollText,
  Scale,
  Landmark,
  Settings,
  Car,
  Megaphone,
} from "lucide-react";

export const managerNav = [
  {
    label: "Özet",
    items: [{ href: "/yonetim", label: "Gösterge", icon: LayoutDashboard }],
  },
  {
    label: "CRM",
    items: [
      { href: "/yonetim/daireler", label: "Daireler", icon: Building2 },
      { href: "/yonetim/sakinler", label: "Sakinler", icon: Users },
      { href: "/yonetim/araclar", label: "Araçlar", icon: Car },
    ],
  },
  {
    label: "Finans",
    items: [
      { href: "/yonetim/aidat", label: "Aidat", icon: Banknote },
      { href: "/yonetim/isletme-projesi", label: "İşletme projesi", icon: Landmark },
      { href: "/yonetim/finans", label: "Muhasebe", icon: ScrollText },
      { href: "/yonetim/banka", label: "Banka / tahsilat", icon: Landmark },
      { href: "/yonetim/icra", label: "İcra", icon: Scale },
      { href: "/yonetim/cari", label: "Cari hesaplar", icon: SquareStack },
    ],
  },
  {
    label: "Operasyon",
    items: [
      { href: "/yonetim/talepler", label: "İş takibi", icon: ClipboardList },
      { href: "/yonetim/demirbas", label: "Bakım / demirbaş", icon: Wrench },
      { href: "/yonetim/stok", label: "Stok", icon: Boxes },
      { href: "/yonetim/sayac", label: "Sayaç", icon: Gauge },
      { href: "/yonetim/personel", label: "Personel", icon: Users },
      { href: "/yonetim/tur", label: "Tur kontrol", icon: Shield },
    ],
  },
  {
    label: "Yaşam",
    items: [
      { href: "/yonetim/duyurular", label: "Duyurular", icon: Bell },
      { href: "/yonetim/iletisim", label: "E-posta / SMS", icon: Mail },
      { href: "/yonetim/rezervasyon", label: "Rezervasyon", icon: CalendarRange },
      { href: "/yonetim/kargo", label: "Kargo", icon: Package },
      { href: "/yonetim/ziyaretci", label: "Ziyaretçi", icon: ParkingCircle },
      { href: "/yonetim/anketler", label: "Anketler", icon: Vote },
      { href: "/yonetim/belgeler", label: "Belgeler", icon: FileText },
      { href: "/yonetim/genel-kurul", label: "Genel kurul", icon: Megaphone },
    ],
  },
  {
    label: "Güvenlik",
    items: [
      { href: "/yonetim/gecis", label: "Geçiş kontrol", icon: Shield },
      { href: "/yonetim/sozlesmeler", label: "Sözleşmeler", icon: ScrollText },
    ],
  },
  {
    label: "Sistem",
    items: [
      { href: "/yonetim/ayarlar", label: "Ayarlar", icon: Settings },
      { href: "/kurumsal", label: "Kurumsal portföy", icon: Truck },
    ],
  },
];
