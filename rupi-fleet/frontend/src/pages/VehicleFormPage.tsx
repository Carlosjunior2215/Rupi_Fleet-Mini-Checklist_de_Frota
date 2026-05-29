import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateVehicle } from "../api/vehicles";

const schema = z.object({
  plate: z.string().min(1, "Placa obrigatória").max(20),
  name: z.string().min(1, "Nome obrigatório").max(100),
  brand: z.string().max(50).optional(),
  model: z.string().max(50).optional(),
});

type FormData = z.infer<typeof schema>;

export function VehicleFormPage() {
  const navigate = useNavigate();
  const { mutateAsync, isPending, error } = useCreateVehicle();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    await mutateAsync(data);
    navigate("/vehicles");
  }

  return (
    <div className="page page-narrow">
      <div className="page-header-text">
        <h1>Novo Veículo</h1>
        <span className="page-subtitle">Cadastre um novo veículo à frota</span>
      </div>

      {error && <div className="error-box">{(error as Error).message}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="form form-card">
        <div className="field">
          <label>Placa *</label>
          <input {...register("plate")} placeholder="ABC-1234" />
          {errors.plate && <span className="field-error">{errors.plate.message}</span>}
        </div>

        <div className="field">
          <label>Nome *</label>
          <input {...register("name")} placeholder="Van 01" />
          {errors.name && <span className="field-error">{errors.name.message}</span>}
        </div>

        <div className="field">
          <label>Marca</label>
          <input {...register("brand")} placeholder="Ford" />
        </div>

        <div className="field">
          <label>Modelo</label>
          <input {...register("model")} placeholder="Transit" />
        </div>

        <div className="form-actions">
          <button type="button" onClick={() => navigate(-1)} className="btn btn-ghost">
            Cancelar
          </button>
          <button type="submit" disabled={isPending} className="btn btn-primary">
            {isPending ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </div>
  );
}
