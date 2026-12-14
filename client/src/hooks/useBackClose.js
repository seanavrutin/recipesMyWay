import { useEffect, useRef } from "react";

// Makes the device/browser back button close an open overlay (full-screen
// recipe, sheet, dialog, menu) instead of leaving the app.
//
// Open overlays form a stack, and the history holds one entry per open overlay.
// Back pops the top overlay. Opening/closing from the UI only changes the
// stack; history is reconciled once per tick, so closing one overlay and
// opening another in the same render (menu -> dialog) needs no history change.
// Calling history.back() and pushState() back to back races in Chrome and can
// navigate out of the app.

const stack = [];
let entries = 0; // overlay history entries currently above the app's own entry
let ignorePops = 0;
let scheduled = false;
let nextId = 0;
let listening = false;

const sync = () => {
    scheduled = false;
    const diff = stack.length - entries;
    if (diff > 0) {
        for (let i = 0; i < diff; i += 1) {
            window.history.pushState({ overlay: true }, "");
        }
    } else if (diff < 0) {
        ignorePops += 1;
        window.history.go(diff);
    }
    entries = stack.length;
};

const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    setTimeout(sync, 0);
};

const onPopState = () => {
    if (ignorePops > 0) {
        ignorePops -= 1;
        return;
    }
    if (entries === 0) return;
    entries -= 1;
    const top = stack.pop();
    if (top) top.close();
};

const useBackClose = (open, onClose) => {
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!open) return undefined;

        if (!listening) {
            window.addEventListener("popstate", onPopState);
            listening = true;
        }

        nextId += 1;
        const id = nextId;
        stack.push({ id, close: () => onCloseRef.current() });
        schedule();

        return () => {
            const idx = stack.findIndex((entry) => entry.id === id);
            if (idx === -1) return; // already closed by the back button
            stack.splice(idx, 1);
            schedule();
        };
    }, [open]);
};

export default useBackClose;
