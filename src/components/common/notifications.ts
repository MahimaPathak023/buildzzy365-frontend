import { createContext, useContext } from "react";

export type ToastKind = "success" | "error" | "info";
export interface NotificationContextValue {
  notify: (message: string, kind?: ToastKind) => void;
}

export const NotificationContext = createContext<NotificationContextValue | null>(null);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotification must be used inside NotificationProvider");
  return context;
};
