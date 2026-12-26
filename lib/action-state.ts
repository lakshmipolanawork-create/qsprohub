/** Result shown under a form after a server action runs. */
export type ActionState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
  /** True when we cannot tell whether a payment was saved; safe to retry. */
  uncertain?: boolean;
};

export const initialActionState: ActionState = { ok: false, message: "" };
