import { toast } from "sonner";

export const appToast = {
  success(message: string) {
    toast.success(message);
  },

  error(message: string) {
    toast.error(message);
  },

  unauthorized(message = "Your session has expired. Please sign in again.") {
    toast.error(message);
  },

  info(message: string) {
    toast(message);
  },
};
