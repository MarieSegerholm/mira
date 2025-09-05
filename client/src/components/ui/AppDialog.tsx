"use client";

import { useEffect, useRef } from "react";

export type AppDialogProps = {
  open: boolean;
  title: string;
  onOK: () => void;
  onCancel: () => void;
  okLabel?: string;
  cancelLabel?: string;
  children?: React.ReactNode;
};

export default function AppDialog({
  open,
  title,
  onOK,
  onCancel,
  okLabel = "OK",
  cancelLabel = "Avbryt",
  children
}: AppDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const firstFocusableRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      // Focus first focusable element
      setTimeout(() => {
        const focusable = dialog.querySelector('input, button') as HTMLElement;
        if (focusable) {
          focusable.focus();
        } else {
          firstFocusableRef.current?.focus();
        }
      }, 0);
    } else {
      if (dialog.open) {
        dialog.close();
      }
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCancel();
      } else if (e.key === "Enter") {
        // Only auto-submit if focus is on an input field
        const activeElement = document.activeElement;
        if (activeElement?.tagName === "INPUT") {
          e.preventDefault();
          onOK();
        }
      } else if (e.key === "Tab") {
        // Focus trap
        const focusableElements = dialog.querySelectorAll(
          'button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        // Check if we have focusable elements before accessing them
        if (focusableElements.length === 0) return;
        
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
          }
        }
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (e.target === dialog) {
        onCancel();
      }
    };

    if (open) {
      dialog.addEventListener("keydown", handleKeyDown);
      dialog.addEventListener("click", handleClickOutside);

      return () => {
        dialog.removeEventListener("keydown", handleKeyDown);
        dialog.removeEventListener("click", handleClickOutside);
      };
    }
  }, [open, onOK, onCancel]);

  if (typeof window === "undefined") {
    return null; // SSR safety
  }

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-modal="true"
      role="dialog"
      aria-labelledby="dialog-title"
    >
      <div className="app-dialog-content">
        <header className="app-dialog-header">
          <h2 id="dialog-title" className="app-dialog-title">
            {title}
          </h2>
        </header>
        
        <div className="app-dialog-body">
          {children}
        </div>
        
        <footer className="app-dialog-footer">
          {cancelLabel && (
            <button
              ref={firstFocusableRef}
              type="button"
              onClick={onCancel}
              className="app-dialog-button app-dialog-button-cancel"
            >
              {cancelLabel}
            </button>
          )}
          <button
            ref={!cancelLabel ? firstFocusableRef : undefined}
            type="button"
            onClick={onOK}
            className="app-dialog-button app-dialog-button-ok"
          >
            {okLabel}
          </button>
        </footer>
      </div>
    </dialog>
  );
}