// SockJS expects the Node.js global alias even when loaded in a browser.
(globalThis as typeof globalThis & { global?: typeof globalThis }).global = globalThis;
