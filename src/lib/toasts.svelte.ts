export type ToastType = 'success' | 'info' | 'error';

export interface Toast {
  text: string;
  type: ToastType;
}

/** Long enough to read a sentence, short enough not to sit over the UI. */
const DISMISS_AFTER_MS = 4000;

class Toasts {
  current = $state<Toast | null>(null);
  #timer: ReturnType<typeof setTimeout> | null = null;

  show(text: string, type: ToastType = 'success') {
    // Cancelling the previous timer is what stops an earlier toast from
    // dismissing a later one. Matching on text instead -- which is what this
    // replaces -- breaks the moment the same message is shown twice, and two
    // identical messages in a row is what a retry looks like.
    if (this.#timer !== null) clearTimeout(this.#timer);
    this.current = { text, type };
    this.#timer = setTimeout(() => {
      this.current = null;
      this.#timer = null;
    }, DISMISS_AFTER_MS);
  }

  dismiss() {
    if (this.#timer !== null) clearTimeout(this.#timer);
    this.#timer = null;
    this.current = null;
  }
}

/**
 * One toast at a time, app-wide. A queue would be worse: a burst of failures
 * would make the user wait out a backlog of messages about the same thing.
 */
export const toasts = new Toasts();
