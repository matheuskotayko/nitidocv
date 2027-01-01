const BASE =
  "inline-flex min-h-11 items-center gap-2 whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40";

/** Also used by links that look like a button. There is one `filled` per screen. */
export const BUTTON = {
  filled: `${BASE} justify-center rounded-md bg-accent px-4.5 font-medium text-white enabled:hover:bg-accent-dark [a&]:hover:bg-accent-dark`,
  danger: `${BASE} justify-center rounded-md bg-danger px-4.5 font-medium text-white hover:opacity-90`,
  text: `${BASE} text-muted enabled:hover:text-ink`,
  add: `${BASE} text-accent hover:text-accent-dark`,
};
