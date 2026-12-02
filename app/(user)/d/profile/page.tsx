"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Award,
  BadgeCheck,
  Briefcase,
  Building,
  CalendarDays,
  Camera,
  ChevronRight,
  Clock3,
  Eye,
  EyeOff,
  Globe,
  HeartPulse,
  Headset,
  Hospital,
  IdCard,
  Info,
  Key,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Smartphone,
  User,
  Users,
  X,
} from "@keyline-icons/react/fill";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PushNotificationControl } from "@/components/user-portal/push-notifications";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type NotifKey = "checkin" | "izin" | "jadwal" | "info";

const DUMMY = {
  nip: "AFC-2021-0427",
  jabatan: "Perawat Pelaksana",
  unit: "Keperawatan",
  lokasi: "Gedung A · Lantai 3",
  shift: "Pagi · 07:00-14:00",
  atasan: "dr. Rendra Wijaya, Sp.PD",
  statusKerja: "Karyawan tetap",
  tanggalMasuk: "12 April 2021",
  masaKerja: "5 tahun 7 bulan",
  tanggalLahir: "14 Juni 1992",
  telepon: "0812-3456-7890",
  alamat: "Jl. Melati No. 18, Sukamaju, Bandung",
  darurat: { nama: "Budi Santoso", hubungan: "Suami", telepon: "0813-9876-5432" },
  dokumen: [
    { nama: "KTP", detail: "NIK ••••••••••4521", berlaku: "Berlaku seumur hidup", status: "Aktif" },
    { nama: "STR Perawat", detail: "No. 3273-0981-2020", berlaku: "Berlaku s.d. 20 Mar 2027", status: "Aktif" },
    { nama: "SIP Perawat", detail: "No. 503/0121/SIP-DKK", berlaku: "Berlaku s.d. 15 Des 2026", status: "Segera berakhir" },
    { nama: "Sertifikat BLS", detail: "Basic Life Support", berlaku: "Berakhir 08 Mei 2026", status: "Kedaluwarsa" },
  ],
  perangkat: [
    { nama: "iPhone 15 · Safari", info: "Bandung · Sekarang", ini: true },
    { nama: "Windows · Chrome", info: "Bandung · 3 hari lalu", ini: false },
  ],
};

const STAT_ITEMS = [
  { label: "Masa kerja", value: "5 th" },
  { label: "Hadir bulan ini", value: "18 hr" },
  { label: "Saldo cuti", value: "8 hr" },
];

const NOTIF_ITEMS: { key: NotifKey; label: string; desc: string }[] = [
  { key: "checkin", label: "Pengingat check-in", desc: "Diingatkan 15 menit sebelum shift" },
  { key: "izin", label: "Status izin & cuti", desc: "Saat pengajuan disetujui atau ditolak" },
  { key: "jadwal", label: "Perubahan jadwal", desc: "Jika shift Anda diubah atasan" },
  { key: "info", label: "Info rumah sakit", desc: "Pengumuman dan kegiatan internal" },
];

const STATUS_STYLE: Record<string, string> = {
  Aktif: "bg-emerald-50 text-emerald-700",
  "Segera berakhir": "bg-amber-50 text-amber-700",
  Kedaluwarsa: "bg-red-50 text-red-700",
};

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors", checked ? "bg-primary" : "bg-muted-foreground/30")}
    >
      <span className={cn("size-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-4.5" : "translate-x-0.5")} />
    </button>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof User; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-rose-50 text-primary">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-base font-medium wrap-break-word">{value}</p>
      </div>
    </div>
  );
}

function MenuRow({ icon: Icon, label, desc, onClick }: { icon: typeof User; label: string; desc: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 py-3 text-left">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-base font-medium">{label}</p>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </div>
      <ChevronRight className="size-4 text-muted-foreground" />
    </button>
  );
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">{title}</CardTitle>
        {action}
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}

export default function EmployeeProfilePage() {
  const { data: session } = authClient.useSession();
  const name = session?.user.name || "Karyawan";
  const email = session?.user.email || "Memuat akun...";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const [personal, setPersonal] = useState({ telepon: DUMMY.telepon, alamat: DUMMY.alamat });
  const [draft, setDraft] = useState(personal);
  const [editing, setEditing] = useState(false);
  const [notif, setNotif] = useState<Record<NotifKey, boolean>>({ checkin: true, izin: true, jadwal: false, info: false });
  const [twoFactor, setTwoFactor] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [pwdError, setPwdError] = useState("");
  const [perangkat, setPerangkat] = useState(DUMMY.perangkat);
  const [notice, setNotice] = useState("");

  const soon = (label: string) => () => setNotice(`${label} belum tersedia di demo.`);

  const startEdit = () => {
    setDraft(personal);
    setEditing(true);
  };

  const saveEdit = () => {
    setPersonal(draft);
    setEditing(false);
    setNotice("Data pribadi berhasil diperbarui.");
  };

  const changePassword = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (data.get("baru") !== data.get("konfirmasi")) {
      setPwdError("Konfirmasi kata sandi tidak sama.");
      return;
    }
    setPwdError("");
    e.currentTarget.reset();
    setShowForm(false);
    setNotice("Kata sandi berhasil diubah.");
  };

  const revoke = (nama: string) => {
    setPerangkat((list) => list.filter((d) => d.nama !== nama));
    setNotice("Perangkat berhasil dikeluarkan.");
  };

  return (
    <div className="space-y-5 p-4 pb-6">
      <div>
        <h1 className="text-2xl font-semibold">Profil</h1>
        <p className="text-base text-muted-foreground">Informasi akun dan pengaturan Anda.</p>
      </div>

      {notice && (
        <div role="status" className="flex items-start justify-between gap-3 rounded-xl bg-emerald-50 p-3 text-base text-emerald-800">
          <span>{notice}</span>
          <button type="button" aria-label="Tutup pemberitahuan" onClick={() => setNotice("")}>
            <X className="size-4" />
          </button>
        </div>
      )}

      <Card className="gap-0 overflow-hidden border-0 py-0 shadow-sm">
        <div className="h-20 bg-linear-to-br from-[#a32225] via-primary to-[#74191c]" />
        <CardContent className="-mt-10 space-y-4 p-4 pt-0">
          <div className="flex items-end justify-between">
            <div className="relative">
              <Avatar className="size-20 border-4 border-background">
                <AvatarFallback className="bg-rose-50 text-lg font-semibold text-primary">{initials || "AK"}</AvatarFallback>
              </Avatar>
              <button
                type="button"
                aria-label="Ubah foto profil"
                onClick={soon("Ubah foto profil")}
                className="absolute -right-1 -bottom-1 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground shadow"
              >
                <Camera className="size-3.5" />
              </button>
            </div>
            <Badge variant="secondary" className="gap-1 text-sm">
              <BadgeCheck />
              Aktif
            </Badge>
          </div>
          <div>
            <p className="text-lg font-semibold">{name}</p>
            <p className="text-base text-muted-foreground">
              {DUMMY.jabatan} · {DUMMY.unit}
            </p>
            <p className="text-sm text-muted-foreground">NIP {DUMMY.nip}</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {STAT_ITEMS.map((item) => (
              <div key={item.label} className="rounded-xl bg-muted/50 p-3 text-center">
                <p className="font-semibold">{item.value}</p>
                <p className="text-sm leading-tight text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Section
        title="Data pribadi"
        action={
          editing ? (
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setEditing(false)}>
                Batal
              </Button>
              <Button onClick={saveEdit}>
                <Save />
                Simpan
              </Button>
            </div>
          ) : (
            <Button variant="outline" onClick={startEdit}>
              Ubah
            </Button>
          )
        }
      >
        <InfoRow icon={User} label="Nama lengkap" value={name} />
        <InfoRow icon={Mail} label="Email" value={email} />
        <InfoRow icon={CalendarDays} label="Tanggal lahir" value={DUMMY.tanggalLahir} />
        {editing ? (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="telepon">Nomor telepon</Label>
              <Input id="telepon" type="tel" className="h-9" value={draft.telepon} onChange={(e) => setDraft({ ...draft, telepon: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="alamat">Alamat</Label>
              <Input id="alamat" className="h-9" value={draft.alamat} onChange={(e) => setDraft({ ...draft, alamat: e.target.value })} />
            </div>
          </>
        ) : (
          <>
            <InfoRow icon={Phone} label="Nomor telepon" value={personal.telepon} />
            <InfoRow icon={MapPin} label="Alamat" value={personal.alamat} />
          </>
        )}
      </Section>

      <Section title="Kepegawaian">
        <InfoRow icon={Briefcase} label="Jabatan" value={DUMMY.jabatan} />
        <InfoRow icon={Building} label="Unit kerja" value={DUMMY.unit} />
        <InfoRow icon={Hospital} label="Lokasi" value={DUMMY.lokasi} />
        <InfoRow icon={Clock3} label="Shift" value={DUMMY.shift} />
        <InfoRow icon={Users} label="Atasan langsung" value={DUMMY.atasan} />
        <InfoRow icon={BadgeCheck} label="Status kerja" value={DUMMY.statusKerja} />
        <InfoRow icon={CalendarDays} label="Tanggal bergabung" value={`${DUMMY.tanggalMasuk} (${DUMMY.masaKerja})`} />
      </Section>

      <Section
        title="Kontak darurat"
        action={
          <Button variant="outline" nativeButton={false} render={<a href={`tel:${DUMMY.darurat.telepon.replace(/\D/g, "")}`} />}>
            <Phone />
            Hubungi
          </Button>
        }
      >
        <InfoRow icon={User} label="Nama" value={DUMMY.darurat.nama} />
        <InfoRow icon={Users} label="Hubungan" value={DUMMY.darurat.hubungan} />
        <InfoRow icon={Phone} label="Telepon" value={DUMMY.darurat.telepon} />
      </Section>

      <Section title="Dokumen & sertifikasi">
        {DUMMY.dokumen.map((doc) => (
          <div key={doc.nama} className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
              <IdCard className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-base font-medium">{doc.nama}</p>
              <p className="truncate text-sm text-muted-foreground">
                {doc.detail} · {doc.berlaku}
              </p>
            </div>
            <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-sm font-medium", STATUS_STYLE[doc.status])}>{doc.status}</span>
          </div>
        ))}
      </Section>

      <Section title="Notifikasi">
        {NOTIF_ITEMS.map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-base font-medium">{item.label}</p>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
            <Toggle
              label={item.label}
              checked={notif[item.key]}
              onChange={(value) => setNotif((n) => ({ ...n, [item.key]: value }))}
            />
          </div>
        ))}
        <div className="border-t pt-4">
          <PushNotificationControl />
        </div>
        <MenuRow icon={Globe} label="Bahasa" desc="Bahasa Indonesia" onClick={soon("Pengaturan bahasa")} />
      </Section>

      <Section title="Keamanan">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-rose-50 text-primary">
              <ShieldCheck className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-base font-medium">Verifikasi dua langkah</p>
              <p className="text-sm text-muted-foreground">Kode dikirim ke ponsel saat login</p>
            </div>
          </div>
          <Toggle label="Verifikasi dua langkah" checked={twoFactor} onChange={setTwoFactor} />
        </div>

        <div className="space-y-3 border-t pt-4">
          <div className="flex items-center justify-between">
            <p className="text-base font-medium">Ubah kata sandi</p>
            <Button variant="outline" onClick={() => setShowForm((v) => !v)}>
              <Key />
              {showForm ? "Tutup" : "Ubah"}
            </Button>
          </div>
          {showForm && (
            <form onSubmit={changePassword} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="lama">Kata sandi saat ini</Label>
                <Input id="lama" name="lama" type={showPwd ? "text" : "password"} className="h-9" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="baru">Kata sandi baru</Label>
                <Input id="baru" name="baru" type={showPwd ? "text" : "password"} className="h-9" minLength={8} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="konfirmasi">Konfirmasi kata sandi baru</Label>
                <Input id="konfirmasi" name="konfirmasi" type={showPwd ? "text" : "password"} className="h-9" minLength={8} required />
              </div>
              {pwdError && <p className="text-sm text-destructive">{pwdError}</p>}
              <div className="flex items-center justify-between gap-2">
                <Button type="button" variant="ghost" onClick={() => setShowPwd((v) => !v)}>
                  {showPwd ? <EyeOff /> : <Eye />}
                  {showPwd ? "Sembunyikan" : "Tampilkan"}
                </Button>
                <Button type="submit" >
                  <Save />
                  Simpan kata sandi
                </Button>
              </div>
            </form>
          )}
        </div>

        <div className="space-y-3 border-t pt-4">
          <p className="text-base font-medium">Perangkat aktif</p>
          {perangkat.map((device) => (
            <div key={device.nama} className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                <Smartphone className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-base font-medium">{device.nama}</p>
                <p className="text-sm text-muted-foreground">{device.info}</p>
              </div>
              {device.ini ? (
                <Badge variant="outline" className="text-sm">Perangkat ini</Badge>
              ) : (
                <Button variant="ghost" onClick={() => revoke(device.nama)}>
                  Keluarkan
                </Button>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Bantuan">
        <MenuRow icon={Headset} label="Pusat bantuan" desc="FAQ dan panduan presensi" onClick={soon("Pusat bantuan")} />
        <MenuRow icon={Phone} label="Hubungi HR" desc="Senin-Jumat, 08.00-16.00" onClick={soon("Hubungi HR")} />
        <MenuRow icon={Info} label="Tentang aplikasi" desc="Versi 1.0.0 · Data demo" onClick={soon("Tentang aplikasi")} />
      </Section>

      <Section title="Ringkasan">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
            <Award className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-base font-medium">Penilaian kinerja</p>
            <p className="text-sm text-muted-foreground">Terakhir dinilai Oktober 2026</p>
          </div>
          <Badge variant="secondary" className="text-sm">Baik</Badge>
        </div>
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-rose-50 text-primary">
            <HeartPulse className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-base font-medium">Pemeriksaan kesehatan</p>
            <p className="text-sm text-muted-foreground">Jadwal berikutnya 10 Jan 2027</p>
          </div>
          <Badge variant="outline" className="text-sm">Jan 2027</Badge>
        </div>
      </Section>

      <Button nativeButton={false} variant="outline" className="w-full" render={<Link href="/sign-out" />}>
        <LogOut />
        Keluar
      </Button>
    </div>
  );
}
