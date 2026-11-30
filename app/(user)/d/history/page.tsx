"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowDownUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  Clock3,
  ClipboardList,
  Download,
  HeartPulse,
  Plane,
} from "@keyline-icons/react/fill";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Status = "Hadir" | "Terlambat" | "Izin" | "Sakit" | "Cuti";
type Filter = "Semua" | "Hadir" | "Terlambat" | "Izin";
type Absensi = {
  id: string;
  tanggal: Date;
  masuk: string | null;
  keluar: string | null;
  status: Status;
  lokasi: string | null;
  catatan: string | null;
};

const TODAY = new Date(2026, 10, 30);
const MIN_MONTH = new Date(2026, 5, 1);
const MAX_MONTH = new Date(2026, 10, 1);
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const FILTERS: Filter[] = ["Semua", "Hadir", "Terlambat", "Izin"];
const IZIN_STATUS: Status[] = ["Izin", "Sakit", "Cuti"];

const STATUS_ICON = { Hadir: CircleCheck, Terlambat: Clock3, Izin: ClipboardList, Sakit: HeartPulse, Cuti: Plane };

const STATUS_STYLE: Record<Status, string> = {
  Hadir: "bg-emerald-50 text-emerald-700",
  Terlambat: "bg-amber-50 text-amber-700",
  Izin: "bg-sky-50 text-sky-700",
  Sakit: "bg-red-50 text-red-700",
  Cuti: "bg-violet-50 text-violet-700",
};

const menit = (jam: string) => {
  const [h, m] = jam.split(":").map(Number);
  return h * 60 + m;
};

const formatDurasi = (total: number) => `${Math.floor(total / 60)} j ${total % 60} m`;

function buildAbsensi(year: number, month: number): Absensi[] {
  const jumlahHari = new Date(year, month + 1, 0).getDate();
  const list: Absensi[] = [];
  for (let d = jumlahHari; d >= 1; d--) {
    const tanggal = new Date(year, month, d);
    if (tanggal > TODAY || tanggal.getDay() === 0 || tanggal.getDay() === 6) continue;
    const seed = (year * 13 + month * 7 + d * 3) % 10;
    const status: Status = seed === 0 ? "Sakit" : seed === 1 ? "Izin" : seed < 4 ? "Terlambat" : "Hadir";
    const tidakHadir = status === "Sakit" || status === "Izin";
    list.push({
      id: `ABS-${year}${String(month + 1).padStart(2, "0")}${String(d).padStart(2, "0")}`,
      tanggal,
      masuk: tidakHadir ? null : status === "Terlambat" ? `08:${String(5 + seed * 3).padStart(2, "0")}` : `07:${String(30 + seed * 3).padStart(2, "0")}`,
      keluar: tidakHadir ? null : `14:${String(seed * 4).padStart(2, "0")}`,
      status,
      lokasi: tidakHadir ? null : "Gedung A · Pintu utama",
      catatan:
        status === "Terlambat" ? "Tiba setelah 08:00, tercatat terlambat."
          : status === "Izin" ? "Izin disetujui atasan."
          : status === "Sakit" ? "Surat dokter terlampir."
          : null,
    });
  }
  return list;
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="truncate text-sm font-medium">{value}</p>
    </div>
  );
}

function AbsensiCard({ data, open, onToggle }: { data: Absensi; open: boolean; onToggle: () => void }) {
  const Icon = STATUS_ICON[data.status];
  const tanggalLabel = `${HARI[data.tanggal.getDay()]}, ${data.tanggal.getDate()} ${BULAN[data.tanggal.getMonth()]}`;
  const hadir = data.masuk && data.keluar;

  return (
    <Card>
      <CardContent className="space-y-3">
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 text-left">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
            <Icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{tanggalLabel}</p>
            <p className="text-xs text-muted-foreground">{hadir ? `Shift Pagi · ${data.masuk} - ${data.keluar}` : "Tidak ada check-in"}</p>
          </div>
          <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium", STATUS_STYLE[data.status])}>{data.status}</span>
          {open ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
        </button>

        {open && (
          <div className="space-y-3 border-t pt-3">
            <div className="grid grid-cols-2 gap-3">
              <Meta label="Masuk" value={data.masuk ?? "-"} />
              <Meta label="Keluar" value={data.keluar ?? "-"} />
              <Meta label="Durasi kerja" value={hadir ? formatDurasi(menit(data.keluar!) - menit(data.masuk!)) : "-"} />
              <Meta label="Lokasi" value={data.lokasi ?? "-"} />
            </div>
            {data.catatan && <p className="rounded-xl bg-muted/50 p-3 text-sm">{data.catatan}</p>}
            <p className="text-[11px] text-muted-foreground">{data.id}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function EmployeeHistoryPage() {
  const [cursor, setCursor] = useState(MAX_MONTH);
  const [filter, setFilter] = useState<Filter>("Semua");
  const [urutan, setUrutan] = useState<"terbaru" | "terlama">("terbaru");
  const [openId, setOpenId] = useState<string | null>(null);

  const semua = buildAbsensi(cursor.getFullYear(), cursor.getMonth());
  const jumlahHadir = semua.filter((r) => r.status === "Hadir" || r.status === "Terlambat").length;
  const jumlahTerlambat = semua.filter((r) => r.status === "Terlambat").length;
  const jumlahIzin = semua.filter((r) => IZIN_STATUS.includes(r.status)).length;
  const totalMenit = semua.reduce((sum, r) => (r.masuk && r.keluar ? sum + menit(r.keluar) - menit(r.masuk) : sum), 0);

  const tampil = semua.filter((r) => {
    if (filter === "Semua") return true;
    if (filter === "Izin") return IZIN_STATUS.includes(r.status);
    return r.status === filter;
  });
  const list = urutan === "terbaru" ? tampil : [...tampil].reverse();

  const gantiBulan = (selisih: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + selisih, 1));

  return (
    <div className="space-y-5 p-4 pb-6">
      <div>
        <h1 className="text-xl font-semibold">Riwayat presensi</h1>
        <p className="text-sm text-muted-foreground">Catatan kehadiran Anda per bulan.</p>
      </div>

      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <Button variant="outline" disabled={cursor <= MIN_MONTH} onClick={() => gantiBulan(-1)}>
              <ChevronLeft />
              Bulan lalu
            </Button>
            <p className="text-sm font-semibold">
              {BULAN[cursor.getMonth()]} {cursor.getFullYear()}
            </p>
            <Button variant="outline" disabled={cursor >= MAX_MONTH} onClick={() => gantiBulan(1)}>
              Bulan depan
              <ChevronRight />
            </Button>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50 p-2">
              <p className="font-semibold text-emerald-700">{jumlahHadir}</p>
              <p className="text-[10px] text-emerald-700">Hadir</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-2">
              <p className="font-semibold text-amber-700">{jumlahTerlambat}</p>
              <p className="text-[10px] text-amber-700">Terlambat</p>
            </div>
            <div className="rounded-xl bg-sky-50 p-2">
              <p className="font-semibold text-sky-700">{jumlahIzin}</p>
              <p className="text-[10px] text-sky-700">Izin</p>
            </div>
            <div className="rounded-xl bg-muted/50 p-2">
              <p className="font-semibold">{Math.floor(totalMenit / 60)}j</p>
              <p className="text-[10px] text-muted-foreground">Total kerja</p>
            </div>
          </div>

          <Button variant="outline" className="w-full" onClick={() => toast.info("Unduh rekap belum tersedia di demo.")}>
            <Download />
            Unduh rekap bulan ini
          </Button>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((value) => (
            <Button
              key={value}
              variant={filter === value ? "default" : "outline"}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {value}
            </Button>
          ))}
        </div>
        <Button variant="ghost" onClick={() => setUrutan(urutan === "terbaru" ? "terlama" : "terbaru")}>
          <ArrowDownUp />
          {urutan === "terbaru" ? "Terbaru" : "Terlama"}
        </Button>
      </div>

      <div className="space-y-3">
        {list.length > 0 ? (
          list.map((record) => (
            <AbsensiCard
              key={record.id}
              data={record}
              open={openId === record.id}
              onToggle={() => setOpenId(openId === record.id ? null : record.id)}
            />
          ))
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">Tidak ada catatan untuk filter ini.</CardContent>
          </Card>
        )}
      </div>

      <p className="text-center text-xs text-muted-foreground">Data demo. Akhir pekan dan tanggal mendatang tidak ditampilkan.</p>
    </div>
  );
}
