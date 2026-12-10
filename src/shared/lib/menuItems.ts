/**
 * The rows a menu may move focus to: the enabled `menuitem`s inside `panel`.
 *
 * A row that is disabled is not a stop, so it is excluded here rather than filtered
 * at each call site — one query is the menu's whole notion of "the rows".
 */
export const menuItems = (panel: HTMLElement | null): HTMLElement[] =>
  Array.from(panel?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? []);
