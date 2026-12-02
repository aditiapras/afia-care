"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CircleCheck,
  Clock3,
  HeartPulse,
  History,
  Hourglass,
  LogIn,
  LogOut,
  Megaphone,
  Plane,
  QrCode,
  ShieldPlus,
  X,
} from "@keyline-icons/react/fill";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NewPermitDrawer } from "@/components/user-portal/new-permit-drawer";
import { PortalHeader } from "@/components/user-portal/portal-header";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Phase = "belum" | "bekerja" | "selesai";

const TODAY = new Date(2026, 10, 30);
const CHECK_IN = "07:42";
const CHECK_OUT = "14:06";
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const HARI_SINGKAT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const MINGGU = Array.from({ length: 7 }, (_, i) => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + i));

const JADWAL = [
  { shift: "Pagi", waktu: "07:00-14:00", unit: "Keperawatan · Lantai 3" },
  { shift: "Pagi", waktu: "07:00-14:00", unit: "Keperawatan · Lantai 3" },
  { shift: "Siang", waktu: "14:00-21:00", unit: "IGD" },
  { shift: "Malam", waktu: "21:00-07:00", unit: "IGD" },
  { shift: "Pagi", waktu: "07:00-14:00", unit: "Keperawatan · Lantai 3" },
  { shift: "Libur", waktu: "-", unit: "-" },
  { shift: "Libur", waktu: "-", unit: "-" },
];

const RINGKASAN = [
  { label: "Saldo cuti", value: "8", unit: "hari", icon: CalendarDays, tone: "bg-rose-50 text-primary" },
  { label: "Hadir bulan ini", value: "18", unit: "hari", icon: CircleCheck, tone: "bg-emerald-50 text-emerald-700" },
  { label: "Terlambat", value: "2", unit: "kali", icon: Clock3, tone: "bg-amber-50 text-amber-700" },
  { label: "Menunggu izin", value: "1", unit: "pengajuan", icon: Hourglass, tone: "bg-sky-50 text-sky-700" },
];

const PENGAJUAN = [
  { judul: "Cuti tahunan", periode: "30 Nov - 1 Des", status: "Menunggu", icon: Plane },
  { judul: "Sakit", periode: "12 Nov 2026", status: "Disetujui", icon: HeartPulse },
];

const STATUS_STYLE: Record<string, string> = {
  Menunggu: "bg-amber-50 text-amber-700",
  Disetujui: "bg-emerald-50 text-emerald-700",
};

const PENGUMUMAN = [
  { id: "p1", judul: "Pelatihan BLS wajib", isi: "Sertifikat BLS Anda sudah berakhir. Daftar ulang lewat HR sebelum 10 Des." },
  { id: "p2", judul: "Pemeliharaan sistem", isi: "Presensi dinonaktifkan Sabtu 5 Des pukul 22.00-23.00." },
];

const AKSES_CEPAT = [
  { label: "Scan QR", href: "/d/scan", icon: QrCode },
  { label: "Ajukan izin", href: undefined, icon: Plane },
  { label: "Jadwal saya", href: "#jadwal", icon: CalendarDays },
  { label: "Riwayat", href: "/d/history", icon: History },
];

export default function EmployeeHomePage() {
  const { data: session } = authClient.useSession();
  const firstName = session?.user.name.split(" ")[0] || "Karyawan";
  const [phase, setPhase] = useState<Phase>("belum");
  const [dayIndex, setDayIndex] = useState(0);
  const [pengumuman, setPengumuman] = useState(PENGUMUMAN);

  const jadwal = JADWAL[dayIndex];
  const tanggalDipilih = MINGGU[dayIndex];
  const statusPresensi = {
    belum: { judul: "Belum check-in", sub: "Shift Pagi · 07:00-14:00" },
    bekerja: { judul: "Sedang bekerja", sub: `Check-in ${CHECK_IN} · Shift berakhir 14:00` },
    selesai: { judul: "Presensi selesai", sub: `${CHECK_IN} - ${CHECK_OUT} · Hadir` },
  }[phase];
  const tanggalHariIni = `${HARI[TODAY.getDay()]}, ${TODAY.getDate()} ${BULAN[TODAY.getMonth()]} ${TODAY.getFullYear()}`;

  return (
    <>
      <PortalHeader />
      <div className="relative z-10 -mt-5 space-y-6 rounded-t-3xl bg-[#faf9f8] px-4 pb-6 pt-5">
      <Card className="-mt-9 border-0 shadow-md">
        <CardContent className="space-y-4 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">PRESENSI HARI INI</p>
              <p className="mt-1 text-lg font-semibold">{statusPresensi.judul}</p>
              <p className="text-base text-muted-foreground">{statusPresensi.sub}</p>
            </div>
            <Badge variant="outline" className="shrink-0 text-sm">Demo</Badge>
          </div>

          {phase === "selesai" ? (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" nativeButton={false} render={<Link href="/d/history" />}>
                <History />
                Riwayat
              </Button>
              <Button variant="ghost" onClick={() => setPhase("belum")}>
                Ulangi demo
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => setPhase(phase === "belum" ? "bekerja" : "selesai")}>
                {phase === "belum" ? <LogIn /> : <LogOut />}
                {phase === "belum" ? "Check-in" : "Check-out"}
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href="/d/scan" />}>
                <QrCode />
                Scan QR
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <nav aria-label="Kategori beranda" className="-mx-4 flex gap-5 overflow-x-auto border-b px-4">
        <a href="#untuk-anda" className="shrink-0 border-b-2 border-primary pb-2 text-base font-semibold text-primary">Untuk Anda</a>
        <a href="#jadwal" className="shrink-0 pb-2 text-base text-muted-foreground">Jadwal</a>
        <a href="#ringkasan" className="shrink-0 pb-2 text-base text-muted-foreground">Ringkasan</a>
        <a href="#aktivitas" className="shrink-0 pb-2 text-base text-muted-foreground">Aktivitas</a>
        <a href="#pengumuman" className="shrink-0 pb-2 text-base text-muted-foreground">Pengumuman</a>
      </nav>

      <section id="untuk-anda" className="space-y-4">
        <div>
          <p className="text-sm text-muted-foreground">{tanggalHariIni}</p>
          <h1 className="text-lg font-semibold">Apa kabar, {firstName}?</h1>
          <p className="text-base text-muted-foreground">Akses cepat untuk aktivitas kerja Anda.</p>
        </div>
        <div className="grid grid-cols-4 gap-y-5">
          {AKSES_CEPAT.map(({ label, href, icon: Icon }) => {
            const isi = (
              <>
                <span className="grid size-12 place-items-center rounded-2xl bg-rose-50 text-primary">
                  <Icon className="size-5" />
                </span>
                <span className="text-sm leading-tight text-foreground">{label}</span>
              </>
            );
            const kelas = "flex flex-col items-center gap-2 text-center";

            return href ? (
              <Link key={label} href={href} className={kelas}>
                {isi}
              </Link>
            ) : (
              <NewPermitDrawer key={label} trigger={<button type="button" className={kelas}>{isi}</button>} />
            );
          })}
        </div>
      </section>

      <section id="jadwal" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Jadwal minggu ini</h2>
          <Link href="/d/history" className="text-sm font-medium text-primary">Lihat riwayat</Link>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {MINGGU.map((date, i) => {
            const aktif = i === dayIndex;
            const libur = JADWAL[i].shift === "Libur";
            return (
              <button
                key={date.getDate()}
                type="button"
                aria-pressed={aktif}
                onClick={() => setDayIndex(i)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl py-2 text-sm transition-colors",
                  aktif ? "bg-primary text-primary-foreground" : "bg-white text-muted-foreground hover:bg-muted",
                )}
              >
                <span>{HARI_SINGKAT[date.getDay()]}</span>
                <span className="text-base font-semibold">{date.getDate()}</span>
                <span className={cn("size-1.5 rounded-full", libur ? "bg-muted-foreground/30" : aktif ? "bg-white" : "bg-primary")} />
              </button>
            );
          })}
        </div>
        <Card>
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-rose-50 text-primary">
                <Clock3 className="size-5" />
              </span>
              <div>
                <p className="font-semibold">Shift {jadwal.shift}</p>
                <p className="text-base text-muted-foreground">
                  {jadwal.unit} · {jadwal.waktu}
                </p>
              </div>
            </div>
            <Badge variant={dayIndex === 0 ? "secondary" : "outline"} className="text-sm">
              {dayIndex === 0 ? "Hari ini" : `${tanggalDipilih.getDate()} ${BULAN[tanggalDipilih.getMonth()]}`}
            </Badge>
          </CardContent>
        </Card>
      </section>

      <section id="ringkasan" className="space-y-3">
        <h2 className="font-semibold">Ringkasan Anda</h2>
        <div className="grid grid-cols-2 gap-3">
          {RINGKASAN.map((item) => (
            <Card key={item.label}>
              <CardContent className="space-y-2 p-4">
                <span className={cn("grid size-9 place-items-center rounded-xl", item.tone)}>
                  <item.icon className="size-5" />
                </span>
                <p className="text-sm text-muted-foreground">{item.label}</p>
                <p className="text-xl font-semibold">
                  {item.value} <span className="text-base font-normal">{item.unit}</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id="aktivitas" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Pengajuan terbaru</h2>
          <Link href="/d/permits" className="text-sm font-medium text-primary">Lihat semua</Link>
        </div>
        <Card>
          <CardContent className="space-y-4">
            {PENGAJUAN.map((item) => (
              <div key={item.judul} className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-primary">
                  <item.icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-medium">{item.judul}</p>
                  <p className="truncate text-sm text-muted-foreground">{item.periode}</p>
                </div>
                <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-sm font-medium", STATUS_STYLE[item.status])}>{item.status}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section id="pengumuman" className="space-y-3">
        <h2 className="font-semibold">Pengumuman</h2>
        {pengumuman.length > 0 ? (
          pengumuman.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
                  <Megaphone className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-medium">{item.judul}</p>
                  <p className="text-sm text-muted-foreground">{item.isi}</p>
                </div>
                <Button variant="ghost" aria-label="Tutup pengumuman" onClick={() => setPengumuman((list) => list.filter((p) => p.id !== item.id))}>
                  <X />
                </Button>
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-center text-base text-muted-foreground">Tidak ada pengumuman baru.</p>
        )}
      </section>

      <NewPermitDrawer
        trigger={
          <button
            type="button"
            className="flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl bg-linear-to-r from-[#8f171b] to-primary p-4 text-left text-primary-foreground shadow-sm"
          >
            <div className="space-y-1">
              <p className="text-sm font-medium uppercase tracking-wide text-white/75">Dukungan tim</p>
              <p className="font-semibold">Butuh izin atau cuti?</p>
              <p className="text-base text-white/75">Kirim pengajuan dengan mudah.</p>
            </div>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15">
              <ShieldPlus className="size-6" />
            </span>
          </button>
        }
      />
      </div>
    </>
  );
}
