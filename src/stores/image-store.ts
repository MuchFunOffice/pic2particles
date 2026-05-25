import { create } from "zustand";
import type { ImageSource } from "@/types/image";

interface ImageStore {
  source: ImageSource | null;
  status: "idle" | "processing" | "ready" | "error";
  error: string | null;
  setSource: (source: ImageSource) => void;
  setStatus: (status: ImageStore["status"]) => void;
  setError: (error: string) => void;
  clearImage: () => void;
}

export const useImageStore = create<ImageStore>((set) => ({
  source: null,
  status: "idle",
  error: null,
  setSource: (source) => set({ source, status: "ready", error: null }),
  setStatus: (status) => set({ status }),
  setError: (error) => set({ status: "error", error }),
  clearImage: () => set({ source: null, status: "idle", error: null }),
}));
