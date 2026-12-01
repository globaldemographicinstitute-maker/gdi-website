/**
 * World population chart (slide 2).
 * Historical solid white → dashed yellow to 2100 → dotted after.
 * Non-linear time axis with a break after 10,000 BCE (compressed to 1500).
 */
(function () {
  const W = 860;
  const H = 620;
  const M = { top: 28, right: 168, bottom: 56, left: 52 };

  // Illustrative series aligned to slide labels (billions).
  // Sources noted in the page footnote.
  const historical = [
    { y: -10000, p: 0.02 },
    { y: -5000, p: 0.05 },
    { y: -1000, p: 0.15 },
    { y: 0, p: 0.19 },
    { y: 500, p: 0.21 },
    { y: 1000, p: 0.3 },
    { y: 1500, p: 0.46 },
    { y: 1600, p: 0.55 },
    { y: 1700, p: 0.6 },
    { y: 1750, p: 0.79 },
    { y: 1800, p: 0.99 },
    { y: 1850, p: 1.26 },
    { y: 1900, p: 1.65 },
    { y: 1950, p: 2.5 },
    { y: 1970, p: 3.7 },
    { y: 1990, p: 5.3 },
    { y: 2000, p: 6.15 },
    { y: 2010, p: 7.0 },
    { y: 2024, p: 8.2 },
  ];

  const projected = [
    { y: 2024, p: 8.2 },
    { y: 2035, p: 8.55 },
    { y: 2050, p: 8.9 },
    { y: 2075, p: 8.15 },
    { y: 2100, p: 7.1 },
  ];

  const extended = [
    { y: 2100, p: 7.1 },
    { y: 2150, p: 3.6 },
    { y: 2200, p: 1.4 },
    { y: 2300, p: 0.35 },
    { y: 2400, p: 0.08 },
  ];

  // Piecewise display positions for labelled years (fraction of plot width).
  // Early history compressed; post-1800 stretched so the spike reads like the deck.
  const yearSlots = [
    { y: -10000, t: 0 },
    { y: 1500, t: 0.16 },
    { y: 1800, t: 0.3 },
    { y: 2000, t: 0.46 },
    { y: 2050, t: 0.54 },
    { y: 2100, t: 0.62 },
    { y: 2200, t: 0.78 },
    { y: 2400, t: 1 },
  ];

  function yearToT(year) {
    for (let i = 0; i < yearSlots.length - 1; i++) {
      const a = yearSlots[i];
      const b = yearSlots[i + 1];
      if (year >= a.y && year <= b.y) {
        const u = (year - a.y) / (b.y - a.y);
        return a.t + u * (b.t - a.t);
      }
    }
    if (year < yearSlots[0].y) return 0;
    return 1;
  }

  const plotW = W - M.left - M.right;
  const plotH = H - M.top - M.bottom;
  const yMax = 10;

  function xOf(year) {
    return M.left + yearToT(year) * plotW;
  }

  function yOf(pop) {
    return M.top + plotH - (pop / yMax) * plotH;
  }

  function pathFrom(points) {
    return points
      .map((pt, i) => {
        const x = xOf(pt.y).toFixed(1);
        const y = yOf(pt.p).toFixed(1);
        return (i === 0 ? "M" : "L") + x + " " + y;
      })
      .join(" ");
  }

  function el(name, attrs, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    });
    if (text != null) node.textContent = text;
    return node;
  }

  function build() {
    const host = document.getElementById("population-chart");
    if (!host) return;

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-frame",
      role: "img",
      "aria-label":
        "World population over time: historical rise to 8.2 billion, peak near 8.9 billion around 2050, then decline under the UN low-fertility variant.",
    });

    // Horizontal grid + y labels
    for (let bn = 2; bn <= 10; bn += 2) {
      const y = yOf(bn);
      svg.appendChild(
        el("line", {
          x1: M.left,
          x2: M.left + plotW,
          y1: y,
          y2: y,
          stroke: "#2A2A2A",
          "stroke-width": 1,
        })
      );
      svg.appendChild(
        el(
          "text",
          {
            x: M.left - 10,
            y: y + 4,
            fill: "#7A7A6A",
            "font-family": "DM Mono, monospace",
            "font-size": 12,
            "text-anchor": "end",
          },
          bn + " bn"
        )
      );
    }

    // X axis labels + scale break
    const xLabels = [
      { y: -10000, label: "10,000 BCE" },
      { y: 1500, label: "1500" },
      { y: 1800, label: "1800" },
      { y: 2000, label: "2000" },
      { y: 2200, label: "2200" },
      { y: 2400, label: "2400" },
    ];

    xLabels.forEach((item) => {
      svg.appendChild(
        el(
          "text",
          {
            x: xOf(item.y),
            y: H - 18,
            fill: "#7A7A6A",
            "font-family": "DM Mono, monospace",
            "font-size": 12,
            "text-anchor": "middle",
          },
          item.label
        )
      );
    });

    // // scale-break mark between BCE and 1500
    const breakX = (xOf(-10000) + xOf(1500)) / 2;
    svg.appendChild(
      el(
        "text",
        {
          x: breakX,
          y: H - 18,
          fill: "#5A5A4E",
          "font-family": "DM Mono, monospace",
          "font-size": 12,
          "text-anchor": "middle",
        },
        "//"
      )
    );

    // Lines
    const histPath = pathFrom(historical);
    const projPath = pathFrom(projected);
    const extPath = pathFrom(extended);

    const hist = el("path", {
      d: histPath,
      fill: "none",
      stroke: "#FFFFFF",
      "stroke-width": 2.4,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      class: "chart-line-hist",
    });
    const proj = el("path", {
      d: projPath,
      fill: "none",
      stroke: "#F4E540",
      "stroke-width": 2.4,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "stroke-dasharray": "7 6",
      class: "chart-line-proj",
    });
    const ext = el("path", {
      d: extPath,
      fill: "none",
      stroke: "#F4E540",
      "stroke-width": 2.2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "stroke-dasharray": "2 5",
      class: "chart-line-ext",
    });

    svg.appendChild(hist);
    svg.appendChild(proj);
    svg.appendChild(ext);

    // Markers + callouts
    const markers = [
      {
        y: 2024,
        p: 8.2,
        title: "We are here",
        sub: "8.2 billion people",
        dx: -118,
        dy: -18,
      },
      {
        y: 2050,
        p: 8.9,
        title: "Peak ~2050",
        sub: "~8.9 billion",
        dx: 12,
        dy: -26,
      },
      {
        y: 2100,
        p: 7.1,
        title: "2100: ~7.1 bn",
        sub: "UN low variant",
        dx: 12,
        dy: 8,
      },
      {
        y: 2200,
        p: 1.4,
        title: "2200: ~1.4 bn",
        sub: "if fertility stays\nthis low",
        dx: 12,
        dy: -28,
      },
    ];

    markers.forEach((m) => {
      const cx = xOf(m.y);
      const cy = yOf(m.p);
      svg.appendChild(
        el("circle", {
          cx,
          cy,
          r: 4.5,
          fill: "#F4E540",
          stroke: "#0D0D0D",
          "stroke-width": 1.5,
        })
      );

      const labelX = cx + m.dx;
      const labelY = cy + m.dy;
      svg.appendChild(
        el(
          "text",
          {
            x: labelX,
            y: labelY,
            fill: "#E8E2D0",
            "font-family": "DM Mono, monospace",
            "font-size": 12,
            "font-weight": 500,
          },
          m.title
        )
      );

      m.sub.split("\n").forEach((line, i) => {
        svg.appendChild(
          el(
            "text",
            {
              x: labelX,
              y: labelY + 15 + i * 14,
              fill: "#7A7A6A",
              "font-family": "DM Mono, monospace",
              "font-size": 11,
            },
            line
          )
        );
      });
    });

    host.replaceChildren(svg);

    // Soft reveal (keeps dash patterns intact)
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      [hist, proj, ext].forEach((path, i) => {
        path.style.opacity = "0";
        path.style.transition = `opacity 0.7s ${0.15 + i * 0.18}s ease`;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            path.style.opacity = "1";
          });
        });
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
