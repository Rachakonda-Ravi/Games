(() => {
  "use strict";
  const resume = document.querySelector("[data-resume-position]");
  const save = document.querySelector("[data-save-position]");
  if (!resume && !save) return;
  const dialog = document.createElement("dialog");
  dialog.className = "asta-rules-dialog";
  dialog.setAttribute("aria-labelledby", "asta-position-title");
  dialog.innerHTML = `
    <div class="asta-rules-heading">
      <h2 id="asta-position-title">${resume ? "Resume saved position" : "Save position"}</h2>
      <button class="asta-rules-close" type="button" aria-label="Close position dialog">×</button>
    </div>
    <div class="asta-rules-body">
      <p>${resume ? "Paste the position text from a saved match." : "Copy this text to resume from the start of this turn."}</p>
      <label for="asta-position-text">Position text</label>
      <textarea id="asta-position-text" rows="8" spellcheck="false"></textarea>
      <p class="asta-position-status" role="status"></p>
    </div>
    <div class="asta-rules-footer"><button class="asta-rules-done" type="button">${resume ? "Resume match" : "Copy text"}</button></div>`;
  document.body.append(dialog);
  const field = dialog.querySelector("textarea");
  const status = dialog.querySelector(".asta-position-status");
  field.readOnly = Boolean(save);
  (resume || save).addEventListener("click", () => {
    status.textContent = "";
    if (save) field.value = JSON.stringify(window.AstaChammaExportPosition());
    dialog.showModal();
    field.focus();
    if (save) field.select();
  });
  dialog.querySelector(".asta-rules-close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".asta-rules-done").addEventListener("click", async () => {
    if (save) {
      field.select();
      try {
        await navigator.clipboard.writeText(field.value);
        status.textContent = "Position copied.";
      } catch {
        status.textContent = "Text selected. Copy it to save the position.";
      }
      return;
    }
    try {
      const position = JSON.parse(field.value);
      const colors = ["red", "blue", "green", "yellow"];
      if (position.version !== 1 || !Array.isArray(position.players) ||
          position.players.length < 2 || position.players.length > 4 ||
          !colors.slice(0, position.players.length).includes(position.currentPlayer) ||
          !position.players.some(p => p.mode === "human") ||
          position.players.some((p, i) => p.color !== colors[i] ||
            !["human", "local"].includes(p.mode) ||
            !Number.isInteger(p.captures) || p.captures < 0 ||
            !Array.isArray(p.positions) || p.positions.length !== 4 ||
            p.positions.some(n => !Number.isInteger(n) || n < -1 || n > 25))) {
        throw new Error("Invalid position");
      }
      document.dispatchEvent(new CustomEvent("asta-resume", { detail: position }));
    } catch {
      status.textContent = "Enter valid AstaChamma position text.";
    }
  });
})();
