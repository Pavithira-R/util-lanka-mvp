/**
 * Markup for a button that is busy: a spinning circle followed by `label`.
 * `inline` lines the spinner up with text in buttons that are not flex boxes.
 */
export function spinnerHtml(label, { size = 20, inline = false } = {}) {
  const align = inline ? " display: inline-block; vertical-align: middle;" : "";
  return `<svg class="spinner" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="animation: spin 1s linear infinite; margin-right: 8px;${align}"><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.2)"></circle><path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"></path></svg> ${label}`;
}

/**
 * Disables a button and shows the spinner on it. Returns a function that puts
 * the button back as it was.
 */
export function showButtonSpinner(button, label, options) {
  const originalHtml = button.innerHTML;
  button.disabled = true;
  button.innerHTML = spinnerHtml(label, options);
  return () => {
    button.disabled = false;
    button.innerHTML = originalHtml;
  };
}
