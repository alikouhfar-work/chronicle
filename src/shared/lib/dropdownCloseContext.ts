import { createContext } from 'react';

/**
 * Rows close the menu they live in, including rows a caller composes as children
 * (`DropdownItem` used inside `<Dropdown>` for a row that owns its own action).
 *
 * Its own module, because a context is a value a component file may not declare
 * (Article VI.1) and both the menu and the row read it.
 */
export const DropdownCloseContext = createContext<(() => void) | null>(null);
