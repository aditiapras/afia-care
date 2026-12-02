"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Ban,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  CircleX,
  Clock3,
  HeartPulse,
  Hourglass,
  Info,
  Plane,
  Plus,
  Search,
} from "@keyline-icons/react/fill";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NewPermitDrawer } from "@/components/user-portal/new-permit-drawer";
import { cn } from "@/lib/utils";

type Status = "Menunggu" | "Disetujui" | "Ditolak" | "Dibatalkan";
type Jenis = "Sakit" | "Izin" | "Cuti";
type Permit = {
  id: string;
  jenis: Jenis;
  mulai: string;
  selesai: string;
  durasi: number;
  alasan: string;
  diajukan: string;
  ditinjau: string | null;
  status: Status;
  lampiran: string | null;
  catatan: string | null;
};
type Filter = "Semua" | Status;

const CUTI_BALANCE = 8;

const PERMITS: Permit[] = [
  { id: "WP-2611-03", jenis: "Cuti", mulai: "30 Nov 2026", selesai: "1 Des 2026", durasi: 2, alasan: "Keperluan keluarga", diajukan: "24 Nov 2026", ditinjau: null, status: "Menunggu", lampiran: null, catatan: null },
  { id: "WP-2611-02", jenis: "Sakit", mulai: "12 Nov 2026", selesai: "12 Nov 2026", durasi: 1, alasan: "Pemeriksaan kesehatan", diajukan: "11 Nov 2026", ditinjau: "11 Nov 2026", status: "Disetujui", lampiran: "surat-dokter.pdf", catatan: "Semoga lekas sembuh. Jangan lupa kontrol ulang." },
  { id: "WP-2610-07", jenis: "Izin", mulai: "15 Okt 2026", selesai: "15 Okt 2026", durasi: 1, alasan: "Mengurus dokumen kependudukan", diajukan: "13 Okt 2026", ditinjau: "14 Okt 2026", status: "Ditolak", lampiran: null, catatan: "Jadwal shift sedang padat, silakan ajukan tanggal lain." },
  { id: "WP-2609-11", jenis: "Cuti", mulai: "20 Sep 2026", selesai: "22 Sep 2026", durasi: 3, alasan: "Acara keluarga di luar kota", diajukan: "10 Sep 2026", ditinjau: "12 Sep 2026", status: "Disetujui", lampiran: null, catatan: null },
  { id: "WP-2608-04", jenis: "Izin", mulai: "28 Agu 2026", selesai: "28 Agu 2026", durasi: 1, alasan: "Menghadiri wisuda anak", diajukan: "26 Agu 2026", ditinjau: null, status: "Dibatalkan", lampiran: null, catatan: null },
];

const FILTERS: Filter[] = ["Semua", "Menunggu", "Disetujui", "Ditolak", "Dibatalkan"];

const JENIS_ICON = { Cuti: Plane, Sakit: HeartPulse, Izin: Clock3 };

const STATUS_ICON = { Menunggu: Hourglass, Disetujui: CircleCheck, Ditolak: CircleX, Dibatalkan: Ban };

const STATUS_STYLE: Record<Status, string> = {
  Menunggu: "bg-amber-50 text-amber-700",
  Disetujui: "bg-emerald-50 text-emerald-700",
  Ditolak: "bg-red-50 text-red-700",
  Dibatalkan: "bg-muted text-muted-foreground",
};

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="truncate text-base font-medium">{value}</p>
    </div>
  );
}

function PermitCard({ permit, open, onToggle, onCancel }: { permit: Permit; open: boolean; onToggle: () => void; onCancel: () => void }) {
  const Icon = JENIS_ICON[permit.jenis];
  const StatusIcon = STATUS_ICON[permit.status];
  const steps = [
    { label: "Diajukan", detail: permit.diajukan, done: true },
    { label: "Ditinjau atasan", detail: permit.ditinjau ?? "Menunggu tinjauan", done: !!permit.ditinjau },
    { label: "Keputusan", detail: permit.status, done: permit.status !== "Menunggu" },
  ];

  return (
    <Card>
      <CardContent className="space-y-3">
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-start gap-3 text-left">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-primary">
            <Icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-medium">
              {permit.jenis} · {permit.durasi} hari
            </p>
            <p className="text-base">{permit.durasi > 1 ? `${permit.mulai} - ${permit.selesai}` : permit.mulai}</p>
            <p className="truncate text-sm text-muted-foreground">{permit.alasan}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-sm font-medium", STATUS_STYLE[permit.status])}>
              <StatusIcon className="size-3" />
              {permit.status}
            </span>
            {open ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
          </div>
        </button>

        {open && (
          <div className="space-y-4 border-t pt-4">
            <div className="grid grid-cols-2 gap-3">
              <Meta label="Nomor pengajuan" value={permit.id} />
              <Meta label="Durasi" value={`${permit.durasi} hari`} />
              <Meta label="Mulai" value={permit.mulai} />
              <Meta label="Selesai" value={permit.selesai} />
              <Meta label="Lampiran" value={permit.lampiran ?? "Tidak ada"} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Alasan</p>
              <p className="text-base">{permit.alasan}</p>
            </div>

            <ol className="space-y-3">
              {steps.map((step) => (
                <li key={step.label} className="flex items-start gap-3">
                  <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full", step.done ? "text-emerald-600" : "text-muted-foreground")}>
                    {step.done ? <CircleCheck className="size-5" /> : <Clock3 className="size-5" />}
                  </span>
                  <div>
                    <p className="text-base font-medium">{step.label}</p>
                    <p className="text-sm text-muted-foreground">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            {permit.catatan && (
              <div className="rounded-xl bg-muted/50 p-3 text-base">
                <p className="mb-1 flex items-center gap-1 text-sm text-muted-foreground">
                  <Info className="size-3" />
                  Catatan atasan
                </p>
                {permit.catatan}
              </div>
            )}

            {permit.status === "Menunggu" && (
              <Button variant="outline" className="w-full" onClick={onCancel}>
                <Ban />
                Batalkan pengajuan
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function EmployeePermitsPage() {
  const [items, setItems] = useState(PERMITS);
  const [filter, setFilter] = useState<Filter>("Semua");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(PERMITS[0].id);

  const countOf = (value: Filter) => items.filter((p) => value === "Semua" || p.status === value).length;
  const keyword = query.trim().toLowerCase();
  const visible = items.filter(
    (p) =>
      (filter === "Semua" || p.status === filter) &&
      `${p.jenis} ${p.alasan} ${p.id}`.toLowerCase().includes(keyword),
  );

  const cancel = (id: string) => {
    setItems((list) => list.map((p) => (p.id === id ? { ...p, status: "Dibatalkan" } : p)));
    toast.success("Pengajuan dibatalkan (demo).");
  };

  return (
    <div className="space-y-5 p-4 pb-6">
      <div>
        <h1 className="text-2xl font-semibold">Work permit</h1>
        <p className="text-base text-muted-foreground">Riwayat dan status pengajuan Anda.</p>
      </div>

      <NewPermitDrawer
        trigger={
          <Button className="w-full">
            <Plus />
            Ajukan work permit
          </Button>
        }
      />

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-amber-50 p-3 text-center">
          <p className="text-lg font-semibold text-amber-700">{countOf("Menunggu")}</p>
          <p className="text-sm text-amber-700">Menunggu</p>
        </div>
        <div className="rounded-xl bg-emerald-50 p-3 text-center">
          <p className="text-lg font-semibold text-emerald-700">{countOf("Disetujui")}</p>
          <p className="text-sm text-emerald-700">Disetujui</p>
        </div>
        <div className="rounded-xl bg-rose-50 p-3 text-center">
          <p className="text-lg font-semibold text-primary">{CUTI_BALANCE} hr</p>
          <p className="text-sm text-primary">Saldo cuti</p>
        </div>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Cari pengajuan"
          placeholder="Cari jenis, alasan, atau nomor"
          className="h-9 pl-8"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {FILTERS.map((value) => (
          <Button
            key={value}
            variant={filter === value ? "default" : "outline"}
            aria-pressed={filter === value}
            className="shrink-0"
            onClick={() => setFilter(value)}
          >
            {value}
            <span className="opacity-70">{countOf(value)}</span>
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.length > 0 ? (
          visible.map((permit) => (
            <PermitCard
              key={permit.id}
              permit={permit}
              open={openId === permit.id}
              onToggle={() => setOpenId(openId === permit.id ? null : permit.id)}
              onCancel={() => cancel(permit.id)}
            />
          ))
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-base text-muted-foreground">Tidak ada pengajuan yang cocok.</CardContent>
          </Card>
        )}
      </div>

      <p className="text-center text-sm text-muted-foreground">Data demo. Riwayat akan tersimpan setelah backend permit tersedia.</p>
    </div>
  );
}
