import { requireRole } from "@/lib/auth";
import { Button, Field, inputClass } from "@/components/ui";
import { createWorkOrderAction } from "@/lib/actions";

export default async function Page() {
  await requireRole(["resident"]);
  return (
    <div>
      <h1 className="font-display text-3xl">Yeni talep</h1>
      <form action={createWorkOrderAction} className="mt-4 space-y-3">
        <Field label="Başlık">
          <input name="title" className={inputClass} required placeholder="Örn. Musluk kaçağı" />
        </Field>
        <Field label="Kategori">
          <select name="category" className={inputClass}>
            <option value="tesisat">Tesisat</option>
            <option value="elektrik">Elektrik</option>
            <option value="asansör">Asansör</option>
            <option value="peyzaj">Peyzaj</option>
            <option value="genel">Genel</option>
          </select>
        </Field>
        <Field label="Konum">
          <input name="location" className={inputClass} placeholder="B-102" />
        </Field>
        <Field label="Öncelik">
          <select name="priority" className={inputClass}>
            <option value="normal">Normal</option>
            <option value="high">Yüksek</option>
            <option value="urgent">Acil</option>
          </select>
        </Field>
        <Field label="Açıklama">
          <textarea name="description" className={inputClass} rows={4} required />
        </Field>
        <Button type="submit" className="w-full">
          Gönder
        </Button>
      </form>
    </div>
  );
}
