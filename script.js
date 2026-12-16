"use strict";

/* ============================================================
   Art portfolio lightbox. No dependencies.
   ============================================================ */

const triggers = Array.from(document.querySelectorAll(".zoom"));
const box = document.getElementById("lightbox");
const img = document.getElementById("lb-img");
const caption = document.getElementById("lb-caption");
const closeBtn = document.getElementById("lb-close");
const prevBtn = document.getElementById("lb-prev");
const nextBtn = document.getElementById("lb-next");

let index = 0;
let lastFocus = null;

function show(i) {
  index = (i + triggers.length) % triggers.length;
  const trigger = triggers[index];
  const source = trigger.querySelector("img");
  img.src = trigger.dataset.full;
  img.alt = source ? source.alt : "";
  caption.textContent = trigger.dataset.caption || "";
}

function open(i) {
  lastFocus = document.activeElement;
  show(i);
  box.hidden = false;
  document.body.classList.add("lb-open");
  closeBtn.focus();
}

function close() {
  box.hidden = true;
  document.body.classList.remove("lb-open");
  img.removeAttribute("src");
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

triggers.forEach((trigger, i) => {
  trigger.addEventListener("click", () => open(i));
});

closeBtn.addEventListener("click", close);
prevBtn.addEventListener("click", () => show(index - 1));
nextBtn.addEventListener("click", () => show(index + 1));

box.addEventListener("click", (event) => {
  if (event.target === box) close();
});

window.addEventListener("keydown", (event) => {
  if (box.hidden) return;

  if (event.key === "Escape") {
    event.preventDefault();
    close();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    show(index - 1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    show(index + 1);
  } else if (event.key === "Tab") {
    const focusable = [closeBtn, prevBtn, nextBtn];
    const current = focusable.indexOf(document.activeElement);
    if (current === -1) return;
    event.preventDefault();
    const next = event.shiftKey
      ? (current - 1 + focusable.length) % focusable.length
      : (current + 1) % focusable.length;
    focusable[next].focus();
  }
});
