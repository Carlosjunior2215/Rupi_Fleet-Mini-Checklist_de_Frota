import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { api } from "./client";
import type { ChecklistDetail, Checklist, UploadUrlResponse } from "../types";

interface CreateChecklistInput {
  vehicleId: string;
  tires: "ok" | "attention" | "critical";
  oil: "ok" | "attention" | "critical";
  lights: "ok" | "attention" | "critical";
  notes?: string;
  photoS3Key?: string;
}

export function useChecklist(id: string) {
  return useQuery({
    queryKey: ["checklist", id],
    queryFn: async () => {
      const { data } = await api.get<ChecklistDetail>(`/checklists/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateChecklist(vehicleId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      file,
      ...input
    }: CreateChecklistInput & { file?: File }) => {
      let photoS3Key: string | undefined;

      if (file) {
        const { data: urlData } = await api.post<UploadUrlResponse>(
          "/checklists/upload-url",
          { filename: file.name, contentType: file.type }
        );
        await axios.put(urlData.uploadUrl, file, {
          headers: { "Content-Type": file.type },
        });
        photoS3Key = urlData.key;
      }

      const { data } = await api.post<Checklist>("/checklists", {
        ...input,
        photoS3Key,
      });
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vehicle-checklists", vehicleId] });
    },
  });
}
