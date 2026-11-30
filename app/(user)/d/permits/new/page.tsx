"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ArrowLeft, CalendarDays, Send, Users } from "@keyline-icons/react/fill";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CUTI_BALANCE = 8;
const ATASAN = "dr. Rendra Wijaya, Sp.PD";

const daysBetween = (start: string, end: string) =>
  Math.round((Date.parse(end) - Date.parse(start)) / 86400000) + 1;

const permitSchema = z
  .object({
    type: z.enum(["sakit", "izin", "cuti"]),
    startDate: z.string().min(1, "Tanggal mulai wajib dipilih."),
    endDate: z.string().min(1, "Tanggal selesai wajib dipilih."),
    reason: z.string().trim().min(10, "Alasan minimal 10 karakter."),
    attachment: z.string(),
  })
  .superRefine((values, ctx) => {
    if (!values.startDate || !values.endDate) return;
    const days = daysBetween(values.startDate, values.endDate);
    if (days < 1) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "Tanggal selesai tidak boleh sebelum tanggal mulai." });
    }
    if (values.type === "cuti" && days > CUTI_BALANCE) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: `Melebihi saldo cuti (${CUTI_BALANCE} hari).` });
    }
    if (values.type === "sakit" && days > 1 && !values.attachment) {
      ctx.addIssue({ code: "custom", path: ["attachment"], message: "Surat dokter wajib dilampirkan untuk sakit lebih dari 1 hari." });
    }
  });

type PermitFormValues = z.infer<typeof permitSchema>;

export default function NewPermitPage() {
  const {
    handleSubmit,
    register,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PermitFormValues>({
    resolver: zodResolver(permitSchema),
    defaultValues: { type: "izin", startDate: "", endDate: "", reason: "", attachment: "" },
  });
  const permitType = useWatch({ control, name: "type" });
  const startDate = useWatch({ control, name: "startDate" });
  const endDate = useWatch({ control, name: "endDate" });
  const days = startDate && endDate && endDate >= startDate ? daysBetween(startDate, endDate) : 0;

  function onSubmit() {
    toast.info("Formulir demo: pengajuan belum disimpan ke server.");
  }

  return (
    <div className="space-y-5 p-4 pb-6">
      <Button nativeButton={false} variant="ghost" className="-ml-2" render={<Link href="/d/permits" />}>
        <ArrowLeft />
        Kembali
      </Button>

      <div>
        <h1 className="text-2xl font-semibold">Ajukan work permit</h1>
        <p className="text-sm text-muted-foreground">
          Isi detail sakit, izin, atau cuti untuk ditinjau atasan.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detail pengajuan</CardTitle>
          <CardDescription>Kolom bertanda wajib diisi.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Field data-invalid={!!errors.type}>
              <FieldLabel htmlFor="permit-type">Tipe pengajuan</FieldLabel>
              <Select
                value={permitType}
                onValueChange={(value) => {
                  if (value === "sakit" || value === "izin" || value === "cuti") {
                    setValue("type", value, { shouldValidate: true });
                  }
                }}
              >
                <SelectTrigger id="permit-type" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sakit">Sakit</SelectItem>
                  <SelectItem value="izin">Izin</SelectItem>
                  <SelectItem value="cuti">Cuti</SelectItem>
                </SelectContent>
              </Select>
              <FieldError errors={[errors.type]} />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field data-invalid={!!errors.startDate}>
                <FieldLabel htmlFor="start-date">Tanggal mulai</FieldLabel>
                <Input
                  id="start-date"
                  type="date"
                  aria-invalid={!!errors.startDate}
                  {...register("startDate")}
                />
                <FieldError errors={[errors.startDate]} />
              </Field>

              <Field data-invalid={!!errors.endDate}>
                <FieldLabel htmlFor="end-date">Tanggal selesai</FieldLabel>
                <Input
                  id="end-date"
                  type="date"
                  aria-invalid={!!errors.endDate}
                  {...register("endDate")}
                />
                <FieldError errors={[errors.endDate]} />
              </Field>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-muted/50 p-3 text-sm">
              <span className="flex items-center gap-2 text-muted-foreground">
                <CalendarDays className="size-4" />
                Durasi pengajuan
              </span>
              <span className="font-semibold">{days > 0 ? `${days} hari` : "-"}</span>
            </div>
            {permitType === "cuti" && (
              <p className="text-xs text-muted-foreground">Saldo cuti tersedia: {CUTI_BALANCE} hari.</p>
            )}

            <Field data-invalid={!!errors.reason}>
              <FieldLabel htmlFor="permit-reason">Alasan</FieldLabel>
              <Input
                id="permit-reason"
                placeholder="Jelaskan alasan pengajuan"
                aria-invalid={!!errors.reason}
                {...register("reason")}
              />
              <FieldError errors={[errors.reason]} />
            </Field>

            <Field data-invalid={!!errors.attachment}>
              <FieldLabel htmlFor="attachment">Lampiran</FieldLabel>
              <FieldDescription>PDF, JPG, atau PNG. Wajib untuk sakit lebih dari 1 hari.</FieldDescription>
              <Input
                id="attachment"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                aria-invalid={!!errors.attachment}
                onChange={(e) => setValue("attachment", e.target.files?.[0]?.name ?? "", { shouldValidate: true })}
              />
              <FieldError errors={[errors.attachment]} />
            </Field>

            <div className="flex items-start gap-3 rounded-xl border p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-rose-50 text-primary">
                <Users className="size-4" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Atasan langsung</p>
                <p className="text-sm font-medium">{ATASAN}</p>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              <Send />
              Kirim pengajuan
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Demo UI: data belum dikirim atau disimpan.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
