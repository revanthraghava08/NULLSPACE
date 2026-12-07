
import { create } from "zustand";
import type { Alert } from "@nullspace/shared";

interface AlertState {
  alerts: Alert[];
  addOrUpdateAlert: (alert: Alert) => void;
  clearAlerts: () => void;
}

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],

  addOrUpdateAlert: (alert) => {
    set((state) => {
      const exists = state.alerts.some(
        (item) => item._id === alert._id
      );

      const alerts = exists
        ? state.alerts.map((item) =>
            item._id === alert._id ? alert : item
          )
        : [alert, ...state.alerts];

      return {
        alerts: alerts.sort(
          (a, b) =>
            new Date(b.triggeredAt).getTime() -
            new Date(a.triggeredAt).getTime()
        ),
      };
    });
  },

  clearAlerts: () => set({ alerts: [] }),
}));
