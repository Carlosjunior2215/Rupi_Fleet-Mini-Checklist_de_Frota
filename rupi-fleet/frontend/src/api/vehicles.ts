import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./client";
import type { PaginatedVehicles, Vehicle } from "../types";

interface CreateVehicleInput {
  plate: string;
  name: string;
  brand?: string;
  model?: string;
}

export function useVehicles(page = 1, limit = 20) {
  return useQuery({
    queryKey: ["vehicles", page, limit],
    queryFn: async () => {
      const { data } = await api.get<PaginatedVehicles>("/vehicles", {
        params: { page, limit },
      });
      return data;
    },
  });
}

export function useCreateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateVehicleInput) => {
      const { data } = await api.post<Vehicle>("/vehicles", input);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vehicles"] });
    },
  });
}

export function useVehicleChecklists(vehicleId: string) {
  return useQuery({
    queryKey: ["vehicle-checklists", vehicleId],
    queryFn: async () => {
      const { data } = await api.get(`/vehicles/${vehicleId}/checklists`);
      return data;
    },
    enabled: !!vehicleId,
  });
}
