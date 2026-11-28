"use client";

type ToastKind = "success" | "error" | "message";

interface PendingToast {
  kind: ToastKind;
  message: string;
}

interface ToastApi {
  error: (message: string) => unknown;
  message: (message: string) => unknown;
  success: (message: string) => unknown;
}

interface ToastStore {
  api: ToastApi | null;
  mount: (() => void) | null;
  pending: PendingToast[];
}

// Kept on globalThis so every chunk that imports this module (including
// separately code-split ones) shares one queue and one toaster registration.
const globalStore = globalThis as typeof globalThis & {
  __frameToastStore?: ToastStore;
};

const store = (globalStore.__frameToastStore ??= {
  api: null,
  mount: null,
  pending: [],
});

const flushPending = (): void => {
  if (!store.api) {
    return;
  }

  for (const { kind, message } of store.pending.splice(0)) {
    store.api[kind](message);
  }
};

/**
 * Registered by `<LazyToaster />`. Called right before the first toast so the
 * Toaster is only mounted (and sonner only downloaded) when it is needed.
 */
export const registerToaster = (mount: () => void): (() => void) => {
  store.mount = mount;

  return () => {
    if (store.mount === mount) {
      store.mount = null;
    }
  };
};

/**
 * Registered by the mounted toast viewport once sonner is available.
 */
export const registerToastApi = (api: ToastApi): void => {
  store.api = api;
  flushPending();
};

const createToast =
  (kind: ToastKind) =>
  (message: string): void => {
    if (store.api) {
      store.api[kind](message);
      return;
    }

    store.pending.push({ kind, message });
    store.mount?.();
  };

export const toast = {
  error: createToast("error"),
  message: createToast("message"),
  success: createToast("success"),
};
