/* Sprite de ícones (traço fino, coerente com o logo). Injetado no início do <body>. */
(function () {
  const g = (d) => `<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
  const icons = {
    "i-wa": `<path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.16-1.5A9.93 9.93 0 1 0 12.04 2Zm0 18.13a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.06.89.9-2.98-.2-.31a8.2 8.2 0 1 1 6.86 3.73Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.13-.16.24-.63.8-.77.96-.14.17-.29.19-.53.06a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.71-1.33.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.86 2.04 4.77 4.77 0 0 0 1 2.53 10.9 10.9 0 0 0 4.18 3.7c1.55.67 2.16.73 2.94.61.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.07.15-1.17-.06-.1-.22-.17-.47-.29Z"/>`,
    "i-id": g(`<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16.2c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4M14.5 10h4M14.5 13h3"/>`),
    "i-shield": g(`<path d="M12 3 5 6v5.5c0 4.3 3 7.9 7 9.5 4-1.6 7-5.2 7-9.5V6l-7-3Z"/><path d="m9 12 2.2 2.2L15.5 10"/>`),
    "i-wallet": g(`<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><rect x="4" y="8" width="16" height="11" rx="2"/><path d="M16 13.5h.01"/>`),
    "i-road": g(`<path d="M8 3 4 21M16 3l4 18M12 4v2.5M12 10.5v3M12 17.5V20"/>`),
    "i-fuel": g(`<path d="M4 20V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15M3 20h12M4 10h10"/><path d="M14 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V8.5L18.5 6"/>`),
    "i-drop": g(`<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>`),
    "i-calendar": g(`<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3"/>`),
    "i-clock": g(`<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>`),
    "i-pin": g(`<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>`),
    "i-ig": g(`<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>`),
    "i-seat": g(`<circle cx="12" cy="7" r="3"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>`),
    "i-gear": g(`<circle cx="6" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><path d="M6 8v8M12 8v8M18 8v4H6"/>`),
    "i-snow": g(`<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6l2.5-1.5M9.5 19.5 12 18l2.5 1.5"/>`),
    "i-box": g(`<path d="M3 9h18v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9ZM6 9V5h12v4"/>`),
    "i-search": g(`<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>`),
    "i-arrow": g(`<path d="M5 12h14M13 6l6 6-6 6"/>`),
    "i-back": g(`<path d="M19 12H5M11 6l-6 6 6 6"/>`),
    "i-check": g(`<path d="m5 12.5 4.5 4.5L19 7.5"/>`),
    "i-x": g(`<path d="M6 6l12 12M18 6 6 18"/>`),
    "i-upload": g(`<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>`),
    "i-pix": g(`<path d="m12 3 4.2 4.2a2.5 2.5 0 0 1 0 3.6L12 15l-4.2-4.2a2.5 2.5 0 0 1 0-3.6L12 3Z" transform="translate(0 3)"/>`),
    "i-card": g(`<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>`),
    "i-home": g(`<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8Z"/>`),
    "i-list": g(`<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>`),
    "i-car": g(`<path d="M5 16.5V12l1.8-4.6A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.4L19 12v4.5M3.5 12h17"/><rect x="3.5" y="12" width="17" height="5" rx="1.5"/><path d="M6 17v2M18 17v2M7 14.5h1.5M15.5 14.5H17"/>`),
    "i-users": g(`<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.5M17.5 14.5A5.5 5.5 0 0 1 20.5 19"/>`),
    "i-cog": g(`<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>`),
    "i-chart": g(`<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>`),
    "i-bell": g(`<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16ZM10 20.5a2 2 0 0 0 4 0"/>`),
    "i-alert": g(`<path d="M12 3.5 2.5 20h19L12 3.5ZM12 10v4.5M12 17.2h.01"/>`),
    "i-info": g(`<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>`),
    "i-dot": `<circle cx="12" cy="12" r="4" fill="currentColor"/>`,
    "i-plus": g(`<path d="M12 5v14M5 12h14"/>`),
    "i-ext": g(`<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>`),
    "i-key": g(`<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l2 2M14 9l2 2"/>`),
    "i-flag": g(`<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>`),
    "i-filter": g(`<path d="M4 5h16l-6 7.5V19l-4-2v-4.5L4 5Z"/>`),
    "i-menu": g(`<path d="M4 7h16M4 12h16M4 17h16"/>`),
    "i-out": g(`<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H4"/>`),
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(icons).map(([id, body]) => `<symbol id="${id}" viewBox="0 0 24 24">${body}</symbol>`).join("")}</svg>`;
  const inject = () => document.body.insertAdjacentHTML("afterbegin", svg);
  if (document.body) inject(); else document.addEventListener("DOMContentLoaded", inject);
})();
