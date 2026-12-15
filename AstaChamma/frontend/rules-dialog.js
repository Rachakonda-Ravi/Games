(() => {
  "use strict";
  const dialog = document.createElement("dialog");
  dialog.className = "asta-rules-dialog";
  dialog.setAttribute("aria-labelledby", "asta-rules-title");
  dialog.innerHTML = `
    <div class="asta-rules-heading">
      <h2 id="asta-rules-title">AstaChamma playing rules</h2>
      <button type="button" class="asta-rules-close" aria-label="Close rules">×</button>
    </div>
    <div class="asta-rules-body">
      <section><h3>Goal and pieces</h3><p>Two to four players each have three Knights and one King. Follow your color's 24-space route and bring all four pieces into the center Core.</p></section>
      <section><h3>Gavva and turns</h3><ul>
        <li>A cast gives 1, 2, 3, 4 or 8 points. An 8 grants another cast.</li>
        <li>Resolve bonus casts before moving. Assign complete rolls to pieces in any order. A single roll cannot be split.</li>
        <li>If any accumulated roll cannot be assigned legally, the entire turn is cancelled and the board returns to its position at the start of the turn.</li>
        <li>The turn total cannot exceed 32. Three consecutive 8s followed by a non-8 cancel the turn.</li>
      </ul></section>
      <section><h3>Entering and moving</h3><ul>
        <li>A 4 can enter up to two new pieces from base and an 8 can enter up to four.</li>
        <li>Knights move the number of spaces rolled. Kings move only on even rolls, at half the distance. A piece cannot move past the Core.</li>
        <li>Captured Knights return on a 4 and captured Kings on an 8.</li>
      </ul></section>
      <section><h3>Captures and safe spaces</h3><p>Land on an opponent to capture a piece of the same type. Knights capture Knights and Kings capture Kings. Safe spaces prevent captures. A capture grants another cast.</p></section>
      <section><h3>Core and winning</h3><p>Capture at least one opponent before entering the Core. Entering the Core grants another cast. The first player to bring all four pieces into the Core wins.</p></section>
    </div>
    <div class="asta-rules-footer"><button type="button" class="asta-rules-done">Done</button></div>`;
  document.body.append(dialog);
  document.querySelectorAll("[data-open-rules]").forEach(button => {
    button.addEventListener("click", () => dialog.showModal());
  });
  dialog.querySelectorAll(".asta-rules-close, .asta-rules-done").forEach(button => {
    button.addEventListener("click", () => dialog.close());
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
