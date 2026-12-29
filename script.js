const $ = (id) => document.getElementById(id), page = $("page"), pan = $("pan");
// Heat from 0 to 100. Each stage: from, name on the page, page colour, text colour, note, which bag
const STAGES = [
  [0, "Green", "#cfe86b", "#20330a", "This is how coffee arrives. It smells like hay and tastes like nothing much.", 0],
  [16, "Yellow", "#f7cf5a", "#472a00", "The water leaves first. It starts to smell like toast.", 0],
  [38, "Light", "#e9a45c", "#3f1c06", "First crack. The beans pop like corn and grow to nearly twice the size.", 0],
  [58, "Medium", "#a85a2c", "#fff1df", "Sweet and round. Stop here if you're not sure.", 1],
  [78, "Dark", "#4a2010", "#ffd9ae", "Second crack. Oil comes to the surface and the fruit is gone.", 2],
  [94, "Burnt", "#17100e", "#ff8a4a", "Open a window. We don't sell this one.", 2],
];
const BAGS = [["Classic", 17.9], ["Black", 24.9], ["Strong", 32.9]];
let cooling, running = 0;
const clamp = (v) => Math.max(0, Math.min(1, v));
const roast = () => {
  const h = +$("heat").value, s = STAGES.filter((x) => h >= x[0]).pop();
  page.style.setProperty("--a", s[2]); page.style.setProperty("--k", s[3]);
  if ($("name").textContent !== s[1]) { $("name").textContent = s[1]; $("name").classList.toggle("long", s[1].length > 5); $("note").textContent = s[4]; }
  $("deg").value = Math.round(25 + h * 2.1) + " °C"; $("heat").setAttribute("aria-valuetext", `${$("deg").value}, ${s[1]}`);
  const set = (k, v) => pan.style.setProperty(k, v.toFixed(3));
  set("--gs", clamp(h / 26)); set("--go", 1 - clamp((h - 24) / 12)); set("--ro", clamp((h - 22) / 12)); set("--rb", 1.75 - clamp((h - 24) / 70) * 1.4); set("--rs", 1.15 - clamp((h - 70) / 30) * 0.7); set("--f", clamp((h - 34) / 20)); set("--sm", clamp((h - 45) / 50));
  $("grind").disabled = h < 38; if (h < 38) grind(false);
  $("bh").textContent = h < 38 ? "Not ready yet, but here's what we have" : h >= 94 ? "Maybe let us do it" : `Your roast is closest to ${BAGS[s[5]][0]}`;
  document.querySelectorAll(".bags li").forEach((li, i) => li.classList.toggle("yes", h >= 38 && i === s[5]));
};
const shake = () => { pan.classList.add("hot"); clearTimeout(cooling); cooling = setTimeout(() => pan.classList.remove("hot"), 700); };
const grind = (on) => { pan.classList.toggle("ground", on); $("grind").setAttribute("aria-pressed", on); $("grind").textContent = on ? "Back to beans" : "Grind it"; };
const stop = () => { cancelAnimationFrame(running); running = 0; $("auto").textContent = "Roast it for me"; };
$("heat").oninput = () => { stop(); grind(false); roast(); shake(); };
$("auto").onclick = () => {
  if (running) return stop();
  grind(false); $("auto").textContent = "Stop!"; $("heat").value = 0; let h = 0, was = performance.now();
  const step = (now) => { h += Math.min(60, now - was) * 0.0115; was = now; $("heat").value = h; roast(); shake(); if (h < 100) running = requestAnimationFrame(step); else stop(); };
  running = requestAnimationFrame(step);
};
$("grind").onclick = () => { stop(); grind(!pan.classList.contains("ground")); };
$("note").textContent = STAGES[0][4]; roast();

// Bags you take
const took = [0, 0, 0];
document.querySelector(".bags ul").onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return;
  took[+b.dataset.i]++;
  const n = took.reduce((a, x) => a + x), sum = took.reduce((a, x, i) => a + x * BAGS[i][1], 0);
  $("bill").innerHTML = `${took.map((x, i) => (x ? `${x} ${BAGS[i][0]}` : "")).filter(Boolean).join(", ")}: $${sum.toFixed(2)} <button type="button" id="empty">Put it back</button>`;
  $("cart").textContent = `Bag: ${n}`;
  $("empty").onclick = () => { took.fill(0); $("bill").textContent = ""; $("cart").textContent = "Bag: empty"; };
};

// Cups: 15 g of coffee and 250 ml of water each
const WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight"];
let cups = 2;
const cup = '<svg viewBox="0 0 100 80"><path d="M8 14h66v26a26 26 0 0 1-26 26H34A26 26 0 0 1 8 40z" fill="currentColor"/><path d="M74 22h8a12 12 0 0 1 0 24h-9" fill="none" stroke="currentColor" stroke-width="7"/><path d="M4 74h74" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>';
const pour = (d) => {
  cups = Math.max(1, Math.min(8, cups + d)); $("cn").textContent = WORDS[cups];
  $("gr").textContent = cups * 15 + " g"; $("ml").textContent = cups < 4 ? cups * 250 + " ml" : cups * 0.25 + " litres";
  while ($("cups").children.length > cups) $("cups").lastChild.remove();
  while ($("cups").children.length < cups) $("cups").insertAdjacentHTML("beforeend", cup);
  $("less").disabled = cups === 1; $("more").disabled = cups === 8;
};
$("less").onclick = () => pour(-1); $("more").onclick = () => pour(1); pour(0);
