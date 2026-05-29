import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateChecklist } from "../api/checklists";
import { PhotoUpload } from "../components/PhotoUpload";

const itemStatus = z.enum(["ok", "attention", "critical"]);

const schema = z.object({
  tires: itemStatus,
  oil: itemStatus,
  lights: itemStatus,
  notes: z.string().max(1000).optional(),
});

type FormData = z.infer<typeof schema>;

const statusOptions = [
  { value: "ok", label: "OK" },
  { value: "attention", label: "Atenção" },
  { value: "critical", label: "Crítico" },
] as const;

function StatusSelect({
  label,
  name,
  value,
  onChange,
  error,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      <div className="radio-group">
        {statusOptions.map((opt) => (
          <label key={opt.value} className={`radio-option status-${opt.value}`}>
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
            />
            {opt.label}
          </label>
        ))}
      </div>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export function ChecklistFormPage() {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState<File | undefined>();
  const { mutateAsync, isPending, error } = useCreateChecklist(vehicleId ?? "");

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { tires: "ok", oil: "ok", lights: "ok" },
  });

  async function onSubmit(data: FormData) {
    await mutateAsync({
      vehicleId: vehicleId!,
      ...data,
      file: selectedFile,
    });
    navigate("/vehicles");
  }

  return (
    <div className="page page-narrow">
      <div className="page-header-text">
        <h1>Novo Checklist</h1>
        <span className="page-subtitle">Registre as condições do veículo</span>
      </div>

      {error && <div className="error-box">{(error as Error).message}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="form form-card">
        <Controller
          name="tires"
          control={control}
          render={({ field }) => (
            <StatusSelect
              label="Pneus *"
              name="tires"
              value={field.value}
              onChange={field.onChange}
              error={errors.tires?.message}
            />
          )}
        />

        <Controller
          name="oil"
          control={control}
          render={({ field }) => (
            <StatusSelect
              label="Óleo *"
              name="oil"
              value={field.value}
              onChange={field.onChange}
              error={errors.oil?.message}
            />
          )}
        />

        <Controller
          name="lights"
          control={control}
          render={({ field }) => (
            <StatusSelect
              label="Luzes *"
              name="lights"
              value={field.value}
              onChange={field.onChange}
              error={errors.lights?.message}
            />
          )}
        />

        <div className="field">
          <label>Observações</label>
          <textarea {...register("notes")} rows={3} placeholder="Descreva observações adicionais..." />
        </div>

        <div className="field">
          <label>Foto</label>
          <PhotoUpload onFileSelected={setSelectedFile} />
        </div>

        <div className="form-actions">
          <button type="button" onClick={() => navigate(-1)} className="btn btn-ghost">
            Cancelar
          </button>
          <button type="submit" disabled={isPending} className="btn btn-primary">
            {isPending ? "Enviando..." : "Registrar"}
          </button>
        </div>
      </form>
    </div>
  );
}
