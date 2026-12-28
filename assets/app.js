// BEAM-SLAM project page: headline numbers, memory and accuracy charts, result tables. No dependencies.
(function () {
  "use strict";
  var D = window.BM;
  if (!D) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, attrs, html) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var OURS = /^BEAM-SLAM/;
  var pick = function (rows, name) { return rows.filter(function (r) { return r.method === name; })[0]; };

  var tip = el("div", { class: "tip", role: "tooltip", hidden: "" });
  document.body.appendChild(tip);
  var hideTip = function () { tip.hidden = true; };
  window.addEventListener("scroll", hideTip, { passive: true });
  function hover(node, html) {
    var show = function () {
      tip.innerHTML = html; tip.hidden = false;
      var r = node.getBoundingClientRect();
      tip.style.left = Math.min(window.innerWidth - tip.offsetWidth - 12, Math.max(12, r.left)) + "px";
      tip.style.top = (r.bottom + 8 + tip.offsetHeight > window.innerHeight ? r.top - tip.offsetHeight - 8 : r.bottom + 8) + "px";
    };
    node.addEventListener("mouseenter", show); node.addEventListener("focus", show);
    node.addEventListener("mouseleave", hideTip); node.addEventListener("blur", hideTip);
  }
  // items [{name, v, note}], better "low" | "high"; bars start at zero
  function bars(box, items, better, digits, unit) {
    box.innerHTML = "";
    var rows = items.filter(function (x) { return x.v !== null; }).sort(function (a, b) { return better === "low" ? a.v - b.v : b.v - a.v; });
    var max = Math.max.apply(null, rows.map(function (x) { return x.v; }).concat([1e-9]));
    rows.forEach(function (x) {
      var val = x.v.toFixed(digits);
      var row = el("div", { class: "bar-row" + (OURS.test(x.name) ? " ours" : ""), tabindex: "0" },
        '<span class="bar-name">' + esc(x.label || x.name) + '</span><span class="bar-track"><span class="bar" style="width:' + Math.max(0.6, 100 * x.v / max).toFixed(1) + '%"></span></span><span class="bar-val">' + val + "</span>");
      hover(row, "<strong>" + esc(x.name) + "</strong> " + val + (unit ? " " + unit : "") + (x.note ? "<br>" + esc(x.note) : ""));
      box.appendChild(row);
    });
    return rows;
  }
  function chips(container, opts, get, set) {
    container.innerHTML = "";
    opts.forEach(function (o) {
      var b = el("button", { type: "button", class: "chip", "aria-pressed": String(get() === o[0]) }, o[1]);
      b.addEventListener("click", function () { set(o[0]); });
      container.appendChild(b);
    });
  }
  function table(sel, head, rows, isOurs, badCell) {
    $(sel + " thead").innerHTML = "<tr>" + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr>";
    var body = $(sel + " tbody"); body.innerHTML = "";
    rows.forEach(function (r, i) {
      var cells = r.map(function (c, j) { return "<td" + (badCell && badCell(i, j) ? ' class="bad"' : "") + ">" + esc(c) + "</td>"; }).join("");
      body.appendChild(el("tr", isOurs(i) ? { class: "ours" } : {}, cells));
    });
  }

  // ---- headline numbers, computed from the tables ----
  var me = pick(D.memory, "BEAM-SLAM"), sgs = pick(D.memory, "SGS-SLAM");
  var alloc = D.scenes.slice(0, 8).map(function (s) { return s[7]; });
  var drop = D.bcgmDrop.reduce(function (a, b) { return a + b; }, 0) / D.bcgmDrop.length;
  var t0 = D.bam[0].vals[1], t1 = D.bam[1].vals[1];
  [[me.frames + "", "of 2000 room0 frames mapped on a 16 GB GPU, SGS-SLAM stops at " + sgs.frames],
   [me.res.toFixed(1) + " GiB", "peak reserved memory on room0, SGS-SLAM had " + sgs.res.toFixed(1) + " GiB when it failed"],
   [Math.min.apply(null, alloc).toFixed(1) + "–" + Math.max.apply(null, alloc).toFixed(1), "GiB peak allocation over all eight Replica scenes"],
   ["−" + drop.toFixed(0) + "%", "peak memory with bounded densification, mean of three scenes"],
   ["−" + (100 * (t0 - t1) / t0).toFixed(0) + "%", "online time with adaptive mapping on 500 frames of room0"]].forEach(function (h) {
    $("#headline").appendChild(el("div", {}, "<dt>" + esc(h[0]) + "</dt><dd>" + esc(h[1]) + "</dd>"));
  });

  // ---- peak GPU memory on room0 (Table I, Sec. V-B) ----
  var MM = [["alloc", "Peak allocated (GiB)"], ["res", "Peak reserved (GiB)"]], mm = 1;
  function drawMem() {
    chips($("#mem-metric"), MM.map(function (m, i) { return [i, m[1]]; }), function () { return mm; }, function (v) { mm = v; drawMem(); });
    $("#mem-title").textContent = MM[mm][1] + " · Replica room0";
    bars($("#mem-chart .bars"), D.memory.map(function (r) {
      return { name: r.method, label: r.method + (r.frames < 2000 ? " (OOM)" : ""), v: r[MM[mm][0]], note: r.note + ". PSNR " + r.psnr.toFixed(2) + " dB." };
    }), "low", 2, "GiB");
  }
  drawMem();
  table("#t1", ["Method", "Frames ↑", "Alloc. (GiB) ↓", "Res. (GiB) ↓", "Keyframes (GiB) ↓"],
    D.table1.map(function (r) { return [r.variant, r.vals[0], r.vals[1].toFixed(2), r.vals[2].toFixed(2), r.vals[3].toFixed(2)]; }),
    function (i) { return OURS.test(D.table1[i].variant); });

  // ---- accuracy against published baselines (Table II) ----
  var AM = [["PSNR (dB)", "high", 2], ["MS-SSIM", "high", 3], ["LPIPS", "low", 3], ["Depth L1 (cm)", "low", 2], ["ATE RMSE (cm)", "low", 2], ["mIoU (%)", "high", 2]];
  var am = 0;
  function drawAcc() {
    var m = AM[am];
    chips($("#acc-metric"), AM.map(function (x, i) { return [i, x[0]]; }), function () { return am; }, function (v) { am = v; drawAcc(); });
    var items = D.acc.map(function (r) {
      return { name: r.method, v: r.vals[am], note: am === 3 && /DNS|SNI/.test(r.method) ? "computed on meshes, not comparable with rendered depth" : "" };
    });
    bars($("#acc-chart .bars"), items, m[1], m[2], "");
    $("#acc-title").textContent = m[0] + " · Replica";
    $("#acc-sub").textContent = (m[1] === "low" ? "lower" : "higher") + " is better" + (am === 5 ? " · room0 to room2 and office0, SplaTAM has no semantics" : " · mean over eight scenes");
    var mine = items.filter(function (x) { return OURS.test(x.name); })[0];
    var pool = items.filter(function (x) { return !OURS.test(x.name) && x.v !== null; }).sort(function (a, b) { return m[1] === "low" ? a.v - b.v : b.v - a.v; });
    var best = pool[0], good = m[1] === "low" ? mine.v <= best.v : mine.v >= best.v;
    var rank = 1 + pool.filter(function (x) { return m[1] === "low" ? x.v < mine.v : x.v > mine.v; }).length;
    var v = $("#acc-verdict");
    v.innerHTML = (good ? "BEAM-SLAM is best here. " : "BEAM-SLAM ranks " + ["", "first", "second", "third", "fourth", "fifth"][rank] + ". ") +
      "Best baseline <strong>" + esc(best.name) + "</strong> " + best.v.toFixed(m[2]) + " vs BEAM-SLAM " + mine.v.toFixed(m[2]) + ".";
    v.className = "verdict " + (good ? "is-good" : "is-other");
  }
  drawAcc();

  // ---- per scene (Table III) ----
  table("#t3", ["Scene", "PSNR ↑", "MS-SSIM ↑", "LPIPS ↓", "L1 (cm) ↓", "ATE (cm) ↓", "mIoU (%) ↑", "Alloc. (GiB) ↓", "FPS ↑", "Gaussians (M)"],
    D.scenes.map(function (s) { var d = [0, 2, 3, 3, 2, 2, 2, 2, 3, 2]; return s.map(function (c, j) { return j ? c.toFixed(d[j]) : c; }); }),
    function (i) { return D.scenes[i][0] === "Mean"; });

  // ---- ablation (Tables IV and V); orange marks a value worse than the first row ----
  var lowAbl = [false, true, true, true, false, true], d4 = [2, 3, 3, 3, 2, 2];
  table("#t4", ["Variant", "PSNR ↑", "LPIPS ↓", "L1 (cm) ↓", "ATE (cm) ↓", "mIoU (%) ↑", "Alloc. (GiB) ↓"],
    [["No archive", "out of memory at frame 1294 on room0", "", "", "", "", ""]].concat(D.abl.map(function (r) { return [r.variant].concat(r.vals.map(function (v, j) { return v.toFixed(d4[j]); })); })),
    function (i) { return i === 1; },
    function (i, j) { if (i < 2 || j < 1) return false; var v = D.abl[i - 1].vals[j - 1], f = D.abl[0].vals[j - 1]; return lowAbl[j - 1] ? v > f : v < f; });
  var r4 = $("#t4 tbody tr"); if (r4) { r4.innerHTML = '<td>No archive</td><td colspan="6" style="text-align:left">out of memory at frame 1294 on room0</td>'; }
  var lowBam = [true, true, true, false, true, false], d5 = [0, 1, 2, 2, 3, 2];
  table("#t5", ["Mapping", "Iterations ↓", "Online (s) ↓", "Alloc. (GiB) ↓", "PSNR ↑", "ATE (cm) ↓", "mIoU (%) ↑"],
    D.bam.map(function (r) { return [r.variant].concat(r.vals.map(function (v, j) { return j === 0 ? v.toLocaleString("en-US") : v.toFixed(d5[j]); })); }),
    function () { return false; },
    function (i, j) { if (i < 1 || j < 1) return false; var v = D.bam[1].vals[j - 1], f = D.bam[0].vals[j - 1]; return lowBam[j - 1] ? v > f : v < f; });

  // ---- YouTube facade: nothing loads from YouTube until the click ----
  var yt = $("#yt");
  if (yt) yt.querySelector("button").addEventListener("click", function () {
    yt.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + yt.dataset.id + '?autoplay=1&rel=0" title="BEAM-SLAM video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
  });

  var links = document.querySelectorAll(".toc a");
  if ("IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) links.forEach(function (l) { l.classList.toggle("on", l.getAttribute("href") === "#" + e.target.id); }); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { so.observe(s); });
  }
  var copy = $("#copy-bib");
  copy.addEventListener("click", function () {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText($("#bibtex").textContent).then(function () { copy.textContent = "Copied"; setTimeout(function () { copy.textContent = "Copy"; }, 1600); }, function () {});
  });
})();
