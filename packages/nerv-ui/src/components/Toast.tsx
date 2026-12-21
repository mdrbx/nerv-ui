import type { ReactNode } from "react";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { NervPortalScope } from "../shell";
import { useNervSfx, type NervTone } from "../theme";

export type NervToastTone = Extract<NervTone, "accent" | "nominal" | "warning" | "alert" | "info">;

export interface AddNervToastInput {
  title: string;
  description?: string;
  tone?: NervToastTone;
  timeout?: number;
}

export interface NervToastProviderProps {
  timeout?: number;
  limit?: number;
  children: ReactNode;
}

function NervToastList() {
  const { toasts } = BaseToast.useToastManager();

  return (
    <BaseToast.Portal>
      <NervPortalScope>
        <BaseToast.Viewport className="nerv-toast-viewport" aria-label="Notifications">
          {toasts.map((toast) => {
            const tone = (toast.type as NervToastTone | undefined) ?? "accent";
            return (
              <BaseToast.Root
                key={toast.id}
                toast={toast}
                data-tone={tone}
                className="nerv-toast-root"
              >
                <div className="nerv-toast-head">
                  <BaseToast.Title className="nerv-toast-title" />
                  <BaseToast.Close className="nerv-dialog-close" aria-label="Dismiss notification">
                    ✕
                  </BaseToast.Close>
                </div>
                {toast.description && (
                  <BaseToast.Description className="nerv-toast-desc" />
                )}
              </BaseToast.Root>
            );
          })}
        </BaseToast.Viewport>
      </NervPortalScope>
    </BaseToast.Portal>
  );
}

export function NervToastProvider({
  timeout = 4500,
  limit = 5,
  children,
}: NervToastProviderProps) {
  return (
    <BaseToast.Provider timeout={timeout} limit={limit}>
      {children}
      <NervToastList />
    </BaseToast.Provider>
  );
}

export function useNervToast() {
  const manager = BaseToast.useToastManager();
  const { play } = useNervSfx();

  return {
    add: (input: AddNervToastInput) => {
      const tone = input.tone ?? "accent";
      play(tone === "alert" ? "alert" : tone === "nominal" ? "confirm" : "select");
      return manager.add({
        title: input.title,
        description: input.description,
        type: tone,
        timeout: input.timeout,
        priority: tone === "alert" ? "high" : "low",
      });
    },
    close: (id: string) => manager.close(id),
    toasts: manager.toasts,
  };
}
