import { useCallback, useEffect, useMemo, useState } from "react";
import { PromptContext } from "./promptContext";

const COLORS = { 
    success: "#1e7e37",
    error: "b02a37",
    warning: "b8860b",
    info: "0b5ed7",
};

const overlayStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1100,
};

const dialogStyle = {
    background: "#fff",
    color: "#222",
    padding: "20px 24px",
    borderRadius: "6px",
    minWidth: "320px",
    maxWidth: "460px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.35)",
};

let nextToastId = 1;

function PromptsProvider ({ children }) {
    const [toasts, setToasts] = useState([]);
    const [dialog, setDialog] = useState(null);
    const [inputValue, setInputValue] = useState("");

    const removeToast = useCallback((id) => {
        setToasts((current) => current.filter((toast) => toast.id !== id))
    }, []);

    const showToast = useCallback((type, message) => {
            const id = nextToastId++;
            setToasts((current) => [...current, { id, type, message}]);
            setTimeout(() => removeToast(id), type === "error" ? 7000: 4000);
        }, [removeToast]);

    const notify = useMemo(() => ({
        success: (message) => showToast("success", message),
        error: (message) => showToast("error", message),
        warning: (message) => showToast("warning", message),
        info: (message) => showToast("info", message),
    }), [showToast]);

    const confirm = useCallback((options) => {
        return new Promise((resolve) => {
            setDialog({ ...options, resolve });
        });
    }, []);

    const ask = useCallback((options) => {
        return new Promise((resolve) => {
            setInputValue("");
            setDialog({ ...options, resolve, isAsk: true });
        });
    }, []);

    function finish(confirmed) {
        if (dialog.isAsk) {
            dialog.resolve(confirmed ? inputValue.trim() : null);
        }else {
            dialog.resolve(confirmed);
        }
        setDialog(null);
    }

    useEffect(() => {
        if (!dialog) {
            return;
        }

        function handleKeyDown(e){
            if (e.key === "Escape") {
                dialog.resolve(dialog.isAsk ? null: false);
                setDialog(null);
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [dialog]);

    const value = useMemo(() => ({ notify, confirm, ask }), [notify, confirm, ask]);

    const canConfirm = !dialog?.isAsk || dialog.optional || inputValue.trim() !== "";

    return ( 
        <PromptContext.Provider value={value}>
            {children}

            <div
            aria-live="polite"
            style={{ 
                position: "fixed",
                top: 16,
                right: 16,
                zIndex: 1000,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                maxWidth: 360,
            }}
            >
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        role={toast.type === "error" ? "alert" : "status"}
                        style={{
                            background: "#fff",
                            color: "222",
                            borderLeft: `6px solid ${COLORS[toast.type]}`,
                            boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                            padding: "10px 14px",
                            display: "flex",
                            gap: 12,
                            alignItems: "flex-start",
                        }}
                    >
                        <span style={{ flex: 1 }}>{toast.message}</span>
                        <button type="button" aria-label="Close" onClick={() => removeToast(toast.id)}>x</button>
                    </div>
                ))}
            </div>

            {dialog && (
                <div style = {overlayStyle}>
                    <form role="dialog" aria-modal="true" aria-labelledby="prompt-title" style={dialogStyle}
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (canConfirm){
                                finish(true);
                            }
                        }}
                    >
                        <h3 id="prompt-title" style={{ marginTop: 0}}>
                            {dialog.title ?? "Please confirm"}
                        </h3>
                        <div style={{marginBottom: 12}}>{dialog.message}</div>

                        {dialog.isAsk && (
                            <div style={{ marginBottom: 16}}>
                                {dialog.multiline ? (
                                    <textarea 
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        maxLength={dialog.maxLength}
                                        rows={4}
                                        style={{ width: "100%", boxSizing: "border-box" }}
                                        autoFocus
                                    />
                                ) : (
                                    <input 
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        maxLength={dialog.maxLength}
                                        style={{ width: "100%", boxSizing: "border-box" }}
                                        autoFocus
                                    />
                                )}
                            </div>
                        )}
                        
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                            <button type="button" autoFocus={!dialog.isAsk} onClick={() => finish(false)}>
                                {dialog.cancelText ?? "Cancel"}
                            </button>

                            <button type="submit" disabled={!canConfirm} style={dialog.danger ? {background: COLORS.error } : undefined}>
                                {dialog.confirmText ?? "OK"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </PromptContext.Provider>
    );
}

export default PromptsProvider;
