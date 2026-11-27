import { $ } from '../utils.js?v=1.9.1';
// BigInt avoids rounding when converting large integers.
export function convertNumber(raw, base) { const value = raw.trim(); const pattern = { 2: /^[01]{1,64}$/, 10: /^[0-9]{1,64}$/, 16: /^[0-9a-fA-F]{1,64}$/ }[base]; if (!pattern?.test(value))
    return null; const n = BigInt((base === 2 ? '0b' : base === 16 ? '0x' : '') + value); return { dec: n.toString(10), bin: n.toString(2), hex: n.toString(16).toUpperCase() }; }
export function initConverter(i18n) { const input = $('#num-input'); if (!input)
    return () => { }; const base = $('#num-base'); function update() { const result = convertNumber(input.value, Number(base.value)); for (const key of ['dec', 'bin', 'hex'])
    $('#out-' + key).textContent = result?.[key] ?? '—'; $('#num-error').textContent = result ? '' : i18n.t('labs.invalid'); input.setAttribute('aria-invalid', String(!result)); } input.addEventListener('input', update); base.addEventListener('change', update); update(); return update; }
