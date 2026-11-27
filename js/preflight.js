// Apply the preference before the first paint, avoiding a flash of the wrong theme.
try {
    const saved = localStorage.getItem('sb-theme');
    document.documentElement.dataset.theme = ['light', 'dark'].includes(saved) ? saved : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}
catch {
    document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Respect the motion preference before the first CSS animation.
try { document.documentElement.dataset.motion = localStorage.getItem('sb-motion') === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on'; }
catch { document.documentElement.dataset.motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on'; }
