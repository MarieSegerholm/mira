import React from "react";
import { createRoot } from "react-dom/client";
import AppDialog from "@/components/ui/AppDialog";

// SSR safety guard
const isClient = typeof window !== "undefined";

interface PromptDateOptions {
  title: string;
  message: string;
  value?: string;
}

interface ConfirmBoxOptions {
  title: string;
  message: string;
  okLabel?: string;
  cancelLabel?: string;
}

interface AlertBoxOptions {
  title: string;
  message: string;
  okLabel?: string;
}

export async function promptDate(opts: PromptDateOptions): Promise<string | null> {
  if (!isClient) return null;

  return new Promise((resolve) => {
    let inputValue = opts.value || "";
    let hasError = false;
    let errorMessage = "";

    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    const validateDate = (value: string): boolean => {
      if (!value) {
        errorMessage = "Datum krävs";
        return false;
      }
      
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(value)) {
        errorMessage = "Använd formatet YYYY-MM-DD";
        return false;
      }
      
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        errorMessage = "Ogiltigt datum";
        return false;
      }
      
      return true;
    };

    const cleanup = () => {
      root.unmount();
      document.body.removeChild(container);
    };

    const handleOK = () => {
      if (validateDate(inputValue)) {
        cleanup();
        resolve(inputValue);
      } else {
        hasError = true;
        render();
      }
    };

    const handleCancel = () => {
      cleanup();
      resolve(null);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      inputValue = e.target.value;
      hasError = false;
      errorMessage = "";
      render();
    };

    const render = () => {
      root.render(
        React.createElement(AppDialog, {
          open: true,
          title: opts.title,
          onOK: handleOK,
          onCancel: handleCancel,
          okLabel: "OK",
          cancelLabel: "Avbryt"
        }, 
          React.createElement("div", { style: { minWidth: "300px" } },
            React.createElement("p", { 
              style: { marginBottom: "1rem", color: "#9ca3af" } 
            }, opts.message),
            React.createElement("input", {
              type: "date",
              lang: "sv-SE",
              value: inputValue,
              onChange: handleInputChange,
              style: {
                width: "100%",
                padding: "0.5rem",
                border: hasError ? "2px solid #ef4444" : "1px solid #d1d5db",
                borderRadius: "0.375rem",
                fontSize: "1rem",
                backgroundColor: "white",
                color: "black"
              },
              autoFocus: true
            }),
            hasError && React.createElement("p", {
              style: { 
                color: "#ef4444", 
                fontSize: "0.875rem", 
                marginTop: "0.5rem",
                marginBottom: "0"
              }
            }, errorMessage)
          )
        )
      );
    };

    render();
  });
}

export async function confirmBox(opts: ConfirmBoxOptions): Promise<boolean> {
  if (!isClient) return false;

  return new Promise((resolve) => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    const cleanup = () => {
      root.unmount();
      document.body.removeChild(container);
    };

    const handleOK = () => {
      cleanup();
      resolve(true);
    };

    const handleCancel = () => {
      cleanup();
      resolve(false);
    };

    root.render(
      React.createElement(AppDialog, {
        open: true,
        title: opts.title,
        onOK: handleOK,
        onCancel: handleCancel,
        okLabel: opts.okLabel || "OK",
        cancelLabel: opts.cancelLabel || "Avbryt"
      },
        React.createElement("div", { style: { minWidth: "300px" } },
          React.createElement("p", { 
            style: { margin: "0", color: "#9ca3af" } 
          }, opts.message)
        )
      )
    );
  });
}

export async function alertBox(opts: AlertBoxOptions): Promise<void> {
  if (!isClient) return;

  return new Promise((resolve) => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    const cleanup = () => {
      root.unmount();
      document.body.removeChild(container);
    };

    const handleOK = () => {
      cleanup();
      resolve();
    };

    root.render(
      React.createElement(AppDialog, {
        open: true,
        title: opts.title,
        onOK: handleOK,
        onCancel: handleOK,
        okLabel: opts.okLabel || "OK",
        cancelLabel: "Avbryt"
      },
        React.createElement("div", { style: { minWidth: "300px" } },
          React.createElement("p", { 
            style: { margin: "0", color: "#9ca3af", whiteSpace: "pre-line" } 
          }, opts.message)
        )
      )
    );
  });
}