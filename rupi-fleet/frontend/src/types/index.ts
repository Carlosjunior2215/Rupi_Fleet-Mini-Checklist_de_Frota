export type ItemStatus = "ok" | "attention" | "critical";

export interface Vehicle {
  id: string;
  plate: string;
  name: string;
  brand: string | null;
  model: string | null;
  active: boolean;
  createdAt: string;
}

export interface Checklist {
  id: string;
  vehicleId: string;
  tires: ItemStatus;
  oil: ItemStatus;
  lights: ItemStatus;
  notes: string | null;
  photoS3Key: string | null;
  createdAt: string;
}

export interface ChecklistDetail extends Checklist {
  photoUrl: string | null;
}

export interface PaginatedVehicles {
  data: Vehicle[];
  total: number;
  page: number;
  limit: number;
}

export interface UploadUrlResponse {
  uploadUrl: string;
  key: string;
}
