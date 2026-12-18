/**
 * Discriminated union representing standard async lifecycle states.
 */
export type AsyncState<TData, TError = string> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: TData }
  | { status: 'error'; error: TError };
