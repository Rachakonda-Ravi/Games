(() => {
  const app = document.querySelector(".game-app"),
    tray = document.querySelector("#asta-tools"),
    handle = document.querySelector("#asta-handle"),
    pin = document.querySelector("#asta-full");
  let timer;
  function reveal(open) {
    clearTimeout(timer);
    tray.classList.toggle("expanded", open);
    handle.setAttribute("aria-expanded", String(open));
  }
  function setPinned(pinned) {
    app.classList.toggle("auto-hide", !pinned);
    pin.textContent = pinned ? "Full page" : "Pin menu";
    pin.setAttribute("aria-pressed", String(pinned));
    reveal(false);
  }
  setPinned(localStorage.getItem("asta.menuPinned") === "true");
  pin.onclick = () => {
    const pinned = app.classList.contains("auto-hide");
    setPinned(pinned);
    localStorage.setItem("asta.menuPinned", String(pinned));
    if (!pinned) handle.focus();
  };
  handle.onclick = (e) =>
    reveal(e.pointerType === "mouse" || !tray.classList.contains("expanded"));
  tray.onpointerenter = (e) => {
    if (e.pointerType === "mouse") reveal(true);
  };
  tray.onpointerleave = (e) => {
    if (e.pointerType === "mouse") timer = setTimeout(() => reveal(false), 380);
  };
  tray.onfocusout = (e) => {
    if (!tray.contains(e.relatedTarget)) reveal(false);
  };
  document.addEventListener("pointerdown", (e) => {
    if (!tray.contains(e.target)) reveal(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && tray.classList.contains("expanded")) {
      reveal(false);
      handle.focus();
    }
  });
})();
