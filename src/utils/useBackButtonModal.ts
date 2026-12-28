import { useEffect, useRef } from 'react';

let modalSequence = 0;

function readModalToken(state: unknown): string | undefined {
  if (state && typeof state === 'object' && '__sunshineModal' in state) {
    const value = (state as Record<string, unknown>).__sunshineModal;
    return typeof value === 'string' ? value : undefined;
  }
  return undefined;
}

/**
 * Ensures the mobile/browser Back button closes only the open popup/modal
 * instead of exiting the webpage. Works safely with nested popups and hash routes.
 */
export function useBackButtonModal(isOpen: boolean, onClose: () => void): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    const token = `sunshine-modal-${++modalSequence}-${Date.now()}`;
    const initialHash = window.location.hash;
    let closedByPop = false;

    const currentState =
      window.history.state && typeof window.history.state === 'object'
        ? (window.history.state as Record<string, unknown>)
        : {};

    window.history.pushState({ ...currentState, __sunshineModal: token }, '');

    const handlePopState = (event: PopStateEvent) => {
      if (readModalToken(event.state) !== token) {
        closedByPop = true;
        onCloseRef.current();
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (!closedByPop) {
        window.setTimeout(() => {
          if (
            window.location.hash === initialHash &&
            readModalToken(window.history.state) === token
          ) {
            window.history.back();
          }
        }, 0);
      }
    };
  }, [isOpen]);
}
