// Copy buttons: copy the sibling command, or the element named by data-copy.
document.addEventListener("click", async (e) => {
  const btn = e.target.closest(".copy");
  if (!btn) return;
  const target = btn.dataset.copy
    ? document.getElementById(btn.dataset.copy)
    : btn.parentElement.querySelector("span");
  if (!target) return;
  try {
    await navigator.clipboard.writeText(target.innerText.trim());
    btn.textContent = "Copied";
  } catch {
    btn.textContent = "Press ⌘C";
  }
  setTimeout(() => (btn.textContent = "Copy"), 1600);
});
