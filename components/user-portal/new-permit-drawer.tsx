"use client";

import { useState, type ReactElement } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { CalendarDays, Send, Users } from "@keyline-icons/react/fill";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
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

function PermitForm({ onSubmitted }: { onSubmitted: () => void }) {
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
    onSubmitted();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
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
            <SelectTrigger id="permit-type" className="w-full text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sakit" className="text-sm">Sakit</SelectItem>
              <SelectItem value="izin" className="text-sm">Izin</SelectItem>
              <SelectItem value="cuti" className="text-sm">Cuti</SelectItem>
            </SelectContent>
          </Select>
          <FieldError className="text-sm" errors={[errors.type]} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!errors.startDate}>
            <FieldLabel htmlFor="start-date">Tanggal mulai</FieldLabel>
            <Input id="start-date" type="date" aria-invalid={!!errors.startDate} {...register("startDate")} />
            <FieldError className="text-sm" errors={[errors.startDate]} />
          </Field>

          <Field data-invalid={!!errors.endDate}>
            <FieldLabel htmlFor="end-date">Tanggal selesai</FieldLabel>
            <Input id="end-date" type="date" aria-invalid={!!errors.endDate} {...register("endDate")} />
            <FieldError className="text-sm" errors={[errors.endDate]} />
          </Field>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-muted/50 p-3 text-base">
          <span className="flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="size-4" />
            Durasi pengajuan
          </span>
          <span className="font-semibold">{days > 0 ? `${days} hari` : "-"}</span>
        </div>
        {permitType === "cuti" && (
          <p className="text-sm text-muted-foreground">Saldo cuti tersedia: {CUTI_BALANCE} hari.</p>
        )}

        <Field data-invalid={!!errors.reason}>
          <FieldLabel htmlFor="permit-reason">Alasan</FieldLabel>
          <Input
            id="permit-reason"
            placeholder="Jelaskan alasan pengajuan"
            aria-invalid={!!errors.reason}
            {...register("reason")}
          />
          <FieldError className="text-sm" errors={[errors.reason]} />
        </Field>

        <Field data-invalid={!!errors.attachment}>
          <FieldLabel htmlFor="attachment">Lampiran</FieldLabel>
          <FieldDescription className="text-sm">PDF, JPG, atau PNG. Wajib untuk sakit lebih dari 1 hari.</FieldDescription>
          <Input
            id="attachment"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            aria-invalid={!!errors.attachment}
            onChange={(e) => setValue("attachment", e.target.files?.[0]?.name ?? "", { shouldValidate: true })}
          />
          <FieldError className="text-sm" errors={[errors.attachment]} />
        </Field>

        <div className="flex items-start gap-3 rounded-xl border p-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-rose-50 text-primary">
            <Users className="size-4" />
          </span>
          <div>
            <p className="text-sm text-muted-foreground">Atasan langsung</p>
            <p className="text-base font-medium">{ATASAN}</p>
          </div>
        </div>
      </div>

      <DrawerFooter>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          <Send />
          Kirim pengajuan
        </Button>
        <p className="text-center text-sm text-muted-foreground">Demo UI: data belum dikirim atau disimpan.</p>
      </DrawerFooter>
    </form>
  );
}

export function NewPermitDrawer({ trigger }: { trigger: ReactElement }) {
  const [open, setOpen] = useState(false);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger render={trigger} />
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Ajukan work permit</DrawerTitle>
          <DrawerDescription className="text-sm">Isi detail sakit, izin, atau cuti untuk ditinjau atasan.</DrawerDescription>
        </DrawerHeader>
        <PermitForm onSubmitted={() => setOpen(false)} />
      </DrawerContent>
    </Drawer>
  );
}
