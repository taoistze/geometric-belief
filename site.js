"use strict";

// Reveal the corresponding left or right portion of the original figure.
document.querySelectorAll(".compare input").forEach(input => {
  const panel = input.closest(".compare");
  const update = () => {
    const percent = input.valueAsNumber;
    panel.style.setProperty("--split", percent + "%");
    panel.querySelector(".left").hidden = percent < 28;
    panel.querySelector(".right").hidden = percent > 78;
    input.setAttribute("aria-valuetext", percent + "% baseline, " + (100 - percent) + "% ours");
  };
  input.addEventListener("input", update);
  update();
});

const dialog = document.querySelector("dialog");
if (typeof dialog.showModal === "function") {
  document.querySelectorAll(".enlarge").forEach(figure => {
    figure.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.querySelector("img").src = figure.href;
      dialog.querySelector("img").alt = figure.getAttribute("aria-label");
      dialog.querySelector("a").href = figure.href;
      dialog.showModal();
    });
  });
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
}

// Each viewBox selects an "Ours" cell from the original 4418 × 5305 Figure S3.
// The upper and lower groups have slightly different row heights.
const buttons = Array.from(document.querySelectorAll(".frames button"));
const samples = document.getElementById("samples");
const svgNS = "http://www.w3.org/2000/svg";
const rows = [338, 1667, 2997, 4303];
const scenes = rows.flatMap((y, row) => [0, 1].map(side => {
  const svg = document.createElementNS(svgNS, "svg");
  const image = document.createElementNS(svgNS, "image");
  image.setAttribute("href", "sequences.jpg");
  image.setAttribute("width", "4418");
  image.setAttribute("height", "5305");
  svg.append(image);
  samples.append(svg);
  const firstColumn = row < 2 ? 2307 : 2320;
  return { svg, x: side ? firstColumn : 69, y, height: row < 2 ? 224 : 238 };
}));
function showFrames(step) {
  for (const scene of scenes) {
    const x = scene.x + step * 424;
    scene.svg.setAttribute("viewBox", [x, scene.y, 402, scene.height].join(" "));
    scene.svg.style.aspectRatio = "402 / " + scene.height;
  }
  buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === step)));
  const label = step === 4 ? "all frames" : buttons[step].textContent + " frames";
  samples.setAttribute("aria-label", "Our reconstruction of eight scenes after " + label);
}
buttons.forEach((b, i) => b.addEventListener("click", () => showFrames(i)));
showFrames(4);
document.querySelector(".frames").hidden = false;

const links = Array.from(document.querySelectorAll("nav a"));
const targets = links.map(a => document.querySelector(a.hash));
const header = document.querySelector("header");
function setActiveSection() {
  const active = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
    ? targets.length - 1
    : targets.reduce((current, el, i) =>
        el.getBoundingClientRect().top <= Math.max(header.offsetHeight + 64, window.innerHeight * 0.27) ? i : current, 0);
  if (links[active].hasAttribute("aria-current")) return;
  links.forEach((link, i) => {
    if (i === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", setActiveSection, { passive: true });
window.addEventListener("resize", setActiveSection);
setActiveSection();

// A static field of projected points at the two edges of the title.
const cloud = document.getElementById("cloud");
function drawCloud() {
  const w = cloud.clientWidth, h = cloud.clientHeight;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  cloud.width = w * scale;
  cloud.height = h * scale;
  const ctx = cloud.getContext("2d");
  ctx.scale(scale, scale);
  const width = Math.min(w * 0.27, 480);
  for (const side of [-1, 1]) {
    ctx.fillStyle = side < 0 ? "#2365df" : "#3774e8";
    for (let j = -20; j < 20; j++) {
      for (let i = -2; i * 7 < width; i++) {
        const u = i * 7 / width, v = j / 20;
        const x = i * 7 + j * 1.8;
        const y = h * (0.63 + side * 0.12 * Math.sin(u * 5 + v * 1.25) +
          0.17 * v + 0.08 * Math.cos(5 * u - v + side));
        ctx.globalAlpha = (w < 741 ? 0.17 : 0.35) * (1 - u) ** 1.9 * (1 - v * v);
        ctx.beginPath();
        ctx.arc(side < 0 ? x : w - x, y, 1.15 - 0.36 * u, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  }
}
drawCloud();
if (typeof ResizeObserver !== "undefined") new ResizeObserver(drawCloud).observe(cloud);
