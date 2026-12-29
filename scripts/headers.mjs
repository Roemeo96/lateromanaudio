// Static response values for the presentation build. Vite preview is not the CDN.
export const presentationHeaders = {
  "Content-Security-Policy": [
    "default-src 'none'", "base-uri 'none'", "object-src 'none'", "frame-ancestors 'none'",
    "form-action 'none'", "script-src 'self' 'wasm-unsafe-eval'", "style-src 'self'",
    "style-src-elem 'self' 'sha256-M4KveduwkrVkR4l2/PpZXcG809vxk13u7ZhSoQyghN0=' 'sha256-F7kvx28zBT3UUQL/hTOYst+55RSmqyCY3muSCYmt6A4='",
    "style-src-attr 'none'",
    "img-src 'self'", "connect-src 'self' blob:", "worker-src 'none'",
  ].join("; "),
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "microphone=(self), camera=(), geolocation=(), payment=()",
  "X-Frame-Options": "DENY",
};
