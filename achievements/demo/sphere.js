import {colony} from './colony.js'
// Adapted from the project’s Commander V5 World.ts and Domain.ts.
// Latitude/longitude lookup, depth normals and specular light are cached per surface.
// The texture atlas is 1024 × 512 to keep eight active worlds within mobile budgets.
const src=name=>'./art/tex-'+name.split('.')[0]+'.jpg'
const domainRenderer=(()=>{


const TAU = Math.PI * 2,
  sat = (s) => Math.min(1, Math.max(0, s));
const fields = new Map();
function load(fire) {
  if(!fields.has(fire))
    fields.set(
      fire,
      (async() => {
        const im = new Image();
        im.src = src(fire ? "mantle.png" : "thalassa.png");
        await im.decode();
        const tmp = document.createElement("canvas");
        tmp.width = 1024;
        tmp.height = 512;
        const g = tmp.getContext("2d") ;
        g.drawImage(im, 0, 0);
        return g.getImageData(0, 0, 1024, 512).data;
      })(),
    );
  return fields.get(fire) ;
}
function spark(g, x, y, r, c) {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}
function halo(g, fire, amplitude) {
  const grad = g.createRadialGradient(0, 0, 0.94, 0, 0, 1.53);
  const c = fire ? "255,69,11" : "40,200,224";
  for(const [k, a] of [
    [0, 0.83],
    [0.1, 0.48],
    [0.19, 0.19],
    [0.39, 0.074],
    [1, 0],
  ])
    grad.addColorStop(
      k,
      "rgba(" + c + "," + a * (0.7 + amplitude * 0.51) + ")",
    );
  g.fillStyle = grad;
  g.fillRect(-1.55, -1.55, 3.1, 3.1);
}
// Front and back ring surfaces are clipped by the opaque sphere between passes.
function tide(g, t, front, power) {
  for(let layer = 0; layer < 2; layer++) {
    g.save();
    g.rotate((layer ? 0.39 : -0.34) + 0.035 * Math.sin(0.32 * t + layer));
    const a = layer ? 1.31 : 1.57,
      b = layer ? 0.31 : 0.39,
      start = front ? 0 : Math.PI;
    const glow = g.createLinearGradient(-a, 0, a, 0);
    glow.addColorStop(0, "#cafff9");
    glow.addColorStop(0.22, "#31bdda");
    glow.addColorStop(0.44, "#d7fff6");
    glow.addColorStop(0.68, "#247eac");
    glow.addColorStop(1, "#92fff6");
    g.strokeStyle = glow;
    for(let j = 0; j < 24; j++) {
      const r = 0.908 + j * 0.006 + 0.002 * Math.sin(t * 0.6 + j);
      g.globalAlpha =
        (front ? 0.74 : 0.38) *
        (j === 1 || j === 22
          ? 1
          : 0.08 + 0.38 * (0.5 + 0.5 * Math.sin(j * 12.1 + t * 0.7)));
      g.lineWidth = j === 22 ? 0.012 : 0.0055;
      g.beginPath();
      g.ellipse(0, 0, a * r, b * r, 0, start, start + Math.PI);
      g.stroke();
    }
    g.globalCompositeOperation = "lighter";
    for(let j = 0; j < 126; j++) {
      const r = 0.91 + 0.15 * ((j * 0.75488) % 1),
        u =
          j * 2.4 +
          t * (0.35 + (0.18 * (j % 5)) / 5 + power * 0.08) * (layer ? -1 : 1);
      if(Math.sin(u) > 0 !== front) continue;
      const x = a * r * Math.cos(u),
        y = b * r * Math.sin(u);
      g.globalAlpha =
        (0.5 + 0.48 * Math.sin(11 * j + t * 1.2)) * (front ? 1 : 0.53);
      spark(g, x, y, j % 19 === 0 ? 0.018 : 0.006, "#acfffe");
    }
    g.globalAlpha = front ? 0.94 : 0.44;
    const pos = (t * (layer ? 0.53 : 0.81) + layer * 3.2) % TAU;
    if(Math.sin(pos) > 0 === front) {
      const x = a * 0.99 * Math.cos(pos),
        y = b * 0.99 * Math.sin(pos);
      for(const [size, c] of [
        [0.135, "#16b6ce21"],
        [0.064, "#57ecff68"],
        [0.02, "#f5fffa"],
      ]         )
        spark(g, x, y, size, c);
      g.fillStyle = "#baffff";
      g.fillRect(x - 0.085, y - 0.003, 0.17, 0.006);
    }
    g.restore();
  }
}
function corona(g, t, power) {
  g.save();
  g.globalCompositeOperation = "lighter";
  g.lineCap = "round";
  for(let k = 0; k < 13; k++) {
    const a = k * 2.39996 + 0.037 * t,
      l =
        0.02 +
        0.105 *
          (0.5 + 0.5 * Math.sin(k * 42.6 + t * 0.72)) ** 3 *
          (1 + power * 0.8);
    g.save();
    g.rotate(a);
    for(let j = 0; j < 11; j++) {
      const f = j / 11;
      g.lineWidth = 0.0025 + f * 0.004;
      g.strokeStyle = j % 2 ? "#ff471851" : "#ff9f553d";
      g.beginPath();
      g.moveTo(0.982, -l * 0.69);
      for(let m = 1; m <= 22; m++) {
        const u = m / 22,
          w = Math.sin(u * 3.14159),
          noise =
            0.05 * Math.sin(m * 2.8 + t * 2 + j) +
            0.03 * Math.sin(5 * m + j * 0.3 + 2 * t);
        g.lineTo(
          0.98 + l * (w * (1.2 - 0.7 * f) + noise + 0.18 * Math.sin(u * 5)),
          l * ((u - 0.5) * 2 + noise + w * 0.8),
        );
      }
      g.stroke();
    }
    g.restore();
  }
  for(let j = 0; j < 165; j++) {
    const p = (j * 0.681 + t * (0.11 + (j % 9) * 0.009)) % 1,
      a = j * 2.62 + t * 0.043 + 0.09 * p;
    const r = 0.98 + (0.095 + 0.25 * power) * p;
    g.globalAlpha = (1 - p) ** 2;
    spark(
      g,
      r * Math.cos(a),
      r * Math.sin(a),
      0.003 + (j % 5) * 0.0024,
      j % 3 ? "#ff642b" : "#ffd597",
    );
  }
  g.restore();
}
function domainRenderer(
  node,
  fire,
  large,
) {
  const g = node.getContext("2d") ,
    n = large ? 352 : (node.width >= 360 ? 176 : 136);
  const globe = document.createElement("canvas");
  globe.width = globe.height = n;
  const ctx = globe.getContext("2d") ,
    img = ctx.createImageData(n, n),
    buf = img.data;
  const size = n * n,
    uv = new Int32Array(size),
    lights = new Float32Array(size),
    edge = new Float32Array(size),
    sun = new Float32Array(size),
    wave = new Float32Array(size);
  const tilt = fire ? -0.26 : 0.32,
    co = Math.cos(tilt),
    si = Math.sin(tilt);
  for(let j = 0; j < size; j++) {
    const x = (((j % n) + 0.5) / n) * 2 - 1,
      y = ((Math.floor(j / n) + 0.5) / n) * 2 - 1,
      r = x * x + y * y;
    if(r >= 1) continue;
    const z = Math.sqrt(1 - r),
      lon = Math.atan2(x * co - y * si, z),
      lat = Math.asin(y * co + x * si);
    uv[j] =
      (Math.floor((lat / Math.PI + 0.5) * 512) << 10) |
      (Math.floor((lon / TAU + 0.5) * 1024) & 1023);
    const l = sat(-0.56 * x - 0.72 * y + 0.43 * z);
    lights[j] = l;
    edge[j] = (1 - z) ** 2.4;
    sun[j] = sat(-0.33 * x - 0.41 * y + 0.85 * z) ** 19;
    wave[j] = Math.sqrt((x + 0.38) ** 2 + (y + 0.31) ** 2);
    buf[j * 4 + 3] = 255 * sat((1 - r) * n * 0.41);
  }
  let field,
    dead = false,
    angle = 0,
    last = -1,
    oldPower = 0,
    activated = -9;
  function draw(t, power, turn) {
    if(turn != null) angle = turn;
    else if(last >= 0)
      angle += (t - last) * (fire ? 0.012 : -0.009) * (1 + power * 0.78);
    if(power > 0.91 && oldPower <= 0.91) activated = t;
    last = t;
    oldPower = power;
    if(!field || dead) return;
    const spin = Math.round(angle * 1024),
      drift = Math.round(t * 3.3),
      impulse = (t - activated) * 1.6;
    const phase = 0.5 + 0.5 * Math.sin(t * 1.23);
    for(let j = 0; j < size; j++) {
      const q = j * 4;
      if(!buf[q + 3]) continue;
      const v = uv[j],
        col = (v + spin) & 1023,
        row = v & ~1023,
        k = (row + col) * 4;
      const rim = edge[j],
        l = lights[j],
        shine = sun[j],
        pulse = sat(1 - Math.abs(wave[j] - impulse) * 5);
      if(fire) {
        const grain = field[k + 1] / 255,
          slab = field[k + 2] / 255;
        const heat = field[k] / 255,
          flame =
            heat *
            (0.87 + slab * 0.35 + phase * 0.05 + power * 0.05 + pulse * 0.55);
        const stone = grain * grain * (0.33 + 0.96 * l),
          melt = sat((flame - 0.12) * 2.3);
        buf[q] =
          13 + stone * 140 + melt * 234 + rim * 224 + flame * 58 + shine * 20;
        buf[q + 1] =
          4 + stone * 40 + flame * flame * 179 + rim * 76 + shine * 8;
        buf[q + 2] =
          10 + stone * 39 + sat((flame - 0.72) * 2.85) * 100 + rim * 19;
      } else {
        const depth = field[k] / 255,
          foam = field[k + 2] / 255;
        const cloud = field[(row + ((col + drift + 237) & 1023)) * 4 + 1] / 255;
        const bank = cloud * cloud * (0.55 + 0.61 * foam),
          sunlight = 0.17 + 1.1 * l;
        const reef = sat(1 - Math.abs(depth - 0.66) * 5),
          crest = sat((depth - 0.7) * 4);
        const gloss = shine * (0.24 + foam) * 137,
          p = pulse * 58;
        buf[q] =
          (5 + reef * 28 + bank * 218 + crest * 60) * sunlight +
          rim * 72 +
          gloss +
          p * 0.6;
        buf[q + 1] =
          (40 + depth * 160 + reef * 54 + bank * 131 + foam * 30) * sunlight +
          rim * 205 +
          gloss +
          p;
        buf[q + 2] =
          (78 + depth * 124 + bank * 113 + foam * 34 - crest * 69) * sunlight +
          rim * 235 +
          gloss +
          p;
      }
    }
    ctx.putImageData(img, 0, 0);
    g.setTransform(
      node.width / 4,
      0,
      0,
      node.width / 4,
      node.width / 2,
      node.height / 2,
    );
    g.clearRect(-2, -2, 4, 4);
    halo(g, fire, power);
    if(fire) corona(g, t, power);
    else tide(g, t, false, power);
    colony(g, +node.dataset.city, +node.dataset.sphere, t, false, angle)
    g.drawImage(globe, -1, -1, 2, 2);
    const limb = g.createLinearGradient(-0.5, -0.8, 0.5, 0.8);
    limb.addColorStop(0, fire ? "#fff0aa" : "#e2fffc");
    limb.addColorStop(0.63, fire ? "#ed4811" : "#38c8ed");
    limb.addColorStop(1, fire ? "#ffa850" : "#1f7188");
    g.beginPath();
    g.arc(0, 0, 0.996, 0, TAU);
    g.strokeStyle = limb;
    g.lineWidth = 0.011;
    g.stroke();
    if(!fire) tide(g, t, true, power);
    colony(g, +node.dataset.city, +node.dataset.sphere, t, true, angle)
  }
  load(fire)
    .then((bytes) => {
      if(dead) return;
      field = bytes;
      node.dataset.ready = "yes";
      draw(Math.max(0, last), oldPower, angle);
    })
    .catch(() => (node.dataset.ready = "error"));
  return {
    draw,
    free() {
      dead = true;
    },
  };
}

return domainRenderer
})()


const sky = [
  "月銀",
  "紫晶",
  "赤焰",
  "深海",
  "碧濤",
  "翠綠",
  "琥珀",
  "夕陽",
];
const tones = [
  "#c6e4ff",
  "#d591ff",
  "#ff6239",
  "#58aeff",
  "#54ffe9",
  "#91ed69",
  "#ffd06a",
  "#ff9f3d",
];
const traits = [
  "環形山與雙衛星",
  "水晶簇與稜鏡碎片",
  "熔岩裂谷與噴發的火山",
  "風暴之眼與閃電",
  "潮汐雲帶與雙層水環",
  "森林群島與月老紅線",
  "琥珀岩層與碎石環",
  "日珥與金色日冕",
];
const names = [
  "selene",
  "geode",
  "mantle",
  "tempest",
  "thalassa",
  "canopy",
  "ochre",
  "helios",
];
const tau = Math.PI * 2,
  clamp = (n) => Math.min(1, Math.max(0, n));
const rand = (n) => {
  const v = Math.sin(n * 12.19 + 4.6) * 27144;
  return v - Math.floor(v);
};
const surfaces = new Map();
function texture(i) {
  if(!surfaces.has(i))
    surfaces.set(
      i,
      (async() => {
        const img = new Image();
        img.src = src(names[i] + ".jpg");
        await img.decode();
        const m = document.createElement("canvas");
        m.width = 1024;
        m.height = 512;
        const c = m.getContext("2d") ;
        c.drawImage(img, 0, 0);
        return c.getImageData(0, 0, 1024, 512).data;
      })(),
    );
  return surfaces.get(i) ;
}

function dot(g, x, y, r, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fill();
}
function glow(g, x, y, r, color) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, color.slice(0, 7) + "00");
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function glint(g, x, y, d, color) {
  glow(g, x, y, d * 1.5, color);
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(x, y - d);
  g.lineTo(x + d * 0.16, y - d * 0.14);
  g.lineTo(x + d * 0.8, y);
  g.lineTo(x + d * 0.12, y + d * 0.13);
  g.lineTo(x, y + d);
  g.lineTo(x - d * 0.12, y + d * 0.13);
  g.lineTo(x - d * 0.8, y);
  g.lineTo(x - d * 0.14, y - d * 0.14);
  g.fill();
}
function crystal(g, x, y, d, angle) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(d, d);
  for(const dir of [-1, 1]) {
    g.scale(dir, 1);
    g.beginPath();
    g.moveTo(0, -1);
    g.lineTo(0.44, -0.16);
    g.lineTo(0, 0.85);
    g.fillStyle = dir < 0 ? "#cd86ff" : "#6719c0";
    g.fill();
    g.beginPath();
    g.moveTo(0, -1);
    g.lineTo(0.44, -0.16);
    g.lineTo(0, 0.03);
    g.fillStyle = dir < 0 ? "#fbe5ff" : "#ad4bfe";
    g.fill();
    g.scale(dir, 1);
  }
  g.restore();
}
function leaf(g, x, y, d, angle) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(d, d);
  g.beginPath();
  g.moveTo(0, -1);
  g.quadraticCurveTo(1.1, 0.05, 0, 1);
  g.quadraticCurveTo(-1.1, -0.12, 0, -1);
  g.fillStyle = "#93ef52";
  g.fill();
  g.fillStyle = "#207d48";
  g.beginPath();
  g.moveTo(0, -1);
  g.quadraticCurveTo(-1.1, -0.12, 0, 1);
  g.fill();
  g.restore();
}
function arc(
  g,
  r,
  ry,
  a,
  b,
  tint,
  width,
) {
  g.strokeStyle = tint;
  g.lineWidth = width;
  g.beginPath();
  g.ellipse(0, 0, r, ry, 0, a, b);
  g.stroke();
}
// Split orbital geometry at the horizon so the rear half passes behind the planet.
function orbit(g, i, t, front, power) {
  g.save();
  g.rotate([-0.5, 0, 0, 0, 0.43, -0.49, -0.32, 0][i]);
  const start = front ? 0 : Math.PI,
    end = start + Math.PI;
  if(i === 0) {
    arc(g, 1.47, 0.45, start, end, "#badaffa1", 0.016);
    for(let j = 0; j < 2; j++) {
      const a = t * (0.77 + j * 0.19) + j * 3.6 + 0.42;
      if(Math.sin(a) > 0 !== front) continue;
      const x = Math.cos(a) * 1.47,
        y = Math.sin(a) * 0.45,
        r = j ? 0.091 : 0.15;
      const grad = g.createRadialGradient(
        x - r * 0.48,
        y - r * 0.58,
        0,
        x,
        y,
        r,
      );
      grad.addColorStop(0, "#fff");
      grad.addColorStop(0.42, "#afc7dc");
      grad.addColorStop(0.83, "#30496f");
      grad.addColorStop(1, "#101c39");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, r, 0, tau);
      g.fill();
      for(let q = 0; q < 16; q++) {
        const radius = 0.78 * rand(q + 3) * r;
        dot(
          g,
          x + radius * Math.sin(3.7 * q),
          y + radius * Math.cos(3.7 * q),
          r * (0.04 + 0.12 * rand(q)),
          "#12244242",
        );
      }
    }
  } else if(i === 4) {
    for(const j of [0, 1]) {
      if(j) g.rotate(-0.93);
      const a = 1.56 - j * 0.18,
        b = 0.33 + j * 0.1;
      arc(g, a, b, start, end, "#07cdb8aa", 0.095 - j * 0.035);
      arc(g, a, b, start, end, "#defff8", 0.022);
      for(let n = 0; n < 6; n++) {
        const q = (n * tau) / 6 + t * (0.96 + j * 0.3);
        if(Math.sin(q) > 0 !== front) continue;
        const x = a * Math.cos(q),
          y = b * Math.sin(q);
        dot(g, x, y, 0.052, "#66e3fe");
        dot(g, x - 0.012, y - 0.015, 0.028, "white");
      }
    }
  } else if(i === 5) {
    arc(g, 1.36, 0.39, start, end, "#970c33", 0.027);
    arc(g, 1.36, 0.39, start, end, "#ff5463", 0.015);
    for(let n = 0; n < 6; n++) {
      const a = (n * tau) / 6 + t * 0.66;
      if(Math.sin(a) > 0 !== front) continue;
      leaf(
        g,
        1.36 * Math.cos(a),
        0.39 * Math.sin(a),
        0.068 + power * 0.024,
        a + t * 1.7,
      );
    }
  } else if(i === 6) {
    for(const [r, width, c] of [
      [1.3, 0.13, "#a55924"],
      [1.42, 0.075, "#ffe6a0"],
      [1.52, 0.05, "#ffb642"],
      [1.65, 0.025, "#ffde86"],
    ]         )
      arc(g, r, r * 0.194, start, end, c, width);
    for(let k = 0; k < 24; k++) {
      const r = 1.13 + rand(k) * 0.56;
      arc(
        g,
        r,
        0.194 * r,
        start,
        end,
        k % 3 ? "#fff3c76b" : "#441a0c96",
        0.004 + rand(k + 21) * 0.013,
      );
    }
    for(let j = 0; j < 122; j++) {
      const a = t * (0.3 + 0.12 * rand(j)) + j * 2.4;
      if(Math.sin(a) > 0 !== front) continue;
      const r = 1.46 + rand(j + 9) * 0.43;
      g.fillStyle = j % 3 ? "#f6ba59" : "#ffe8b9";
      const d = 0.007 + 0.031 * rand(j + 67);
      g.save();
      g.translate(r * Math.cos(a), r * 0.19 * Math.sin(a));
      g.rotate(j + t * 0.65);
      g.beginPath();
      g.moveTo(-d, -d * 0.27);
      g.lineTo(d * 0.27, -d * 0.7);
      g.lineTo(d, 0.25 * d);
      g.lineTo(-0.45 * d, 0.72 * d);
      g.fill();
      g.fillStyle = "#996030";
      g.beginPath();
      g.moveTo(-d, -d * 0.27);
      g.lineTo(d, 0.25 * d);
      g.lineTo(-0.45 * d, 0.72 * d);
      g.fill();
      g.restore();
    }
  }
  g.restore();
}
function rim(g, i, t, p) {
  if(i === 1) {
    for(let k = 0; k < 10; k++) {
      const a = k * 0.628 + 0.22 * Math.sin(t * 0.83) + 0.27;
      const d = 1.01 + rand(k) * 0.12 + 0.07 * Math.sin(t * 1.6 + k) + p * 0.12;
      crystal(
        g,
        Math.cos(a) * d,
        Math.sin(a) * d,
        (k % 3 ? 0.105 : 0.27) * (1 + p * 0.27),
        a + 1.57,
      );
    }
  }
  if(i === 2) {
    for(let k = 0; k < 7; k++) {
      const a = k * 2.41 + t * 0.11,
        phase = t * 2 + k * 1.32;
      const height = 0.22 + 0.18 * Math.sin(phase) + 0.18 * p;
      g.save();
      g.rotate(a);
      glow(g, 0, -0.99, 0.46, "#ff5115f0");
      for(let j = 0; j < 8; j++) {
        const q = (rand(j + 5 * k) + t * (0.52 + rand(k) * 0.37)) % 1;
        const x = (rand(k + j) - 0.5) * q * 0.8,
          y = -0.94 - height * 4 * q * (1 - q);
        glow(g, x, y, 0.09, "#ff4011ee");
        dot(g, x, y, 0.015 + rand(j) * 0.022, "#ffcc59");
      }
      g.restore();
    }
  }
  if(i === 7) {
    for(let k = 0; k < 112; k++) {
      const a = k * 2.4 + 0.049 * Math.sin(t + k),
        length =
          0.065 +
          (0.08 + p * 0.15) * Math.pow(Math.sin(t * 1.7 + k * 0.2), 2) +
          rand(k) * 0.12;
      g.save();
      g.rotate(a);
      g.beginPath();
      g.moveTo(-0.14, -0.91);
      g.quadraticCurveTo(0.06, -1.07, -0.08 * Math.sin(k + t * 2), -1 - length);
      g.quadraticCurveTo(0.14, -1.06, 0.14, -0.89);
      g.fillStyle = k % 3 ? "#ffa30b79" : "#ffdd6b96";
      g.fill();
      g.restore();
    }
    for(let j = 0; j < 4; j++) {
      g.save();
      g.rotate(j * 1.84 + t * 0.16 + 0.72);
      g.strokeStyle = "#ffcd67";
      g.lineWidth = 0.012;
      g.beginPath();
      g.moveTo(-0.28, -0.94);
      g.bezierCurveTo(
        -0.35,
        -1.46,
        0.45,
        -1.64 - 0.22 * Math.sin(j + t * 2),
        0.16,
        -0.91,
      );
      g.stroke();
      g.restore();
    }
  }
  if(i === 5) {
    for(let k = 0; k < 13; k++) {
      const a = 3.3 + k * 0.235,
        d = 0.98 + rand(k) * 0.11;
      leaf(
        g,
        d * Math.cos(a),
        d * Math.sin(a),
        0.044 + rand(k) * 0.052,
        a + 1.4 + 0.28 * Math.sin(k + t * 2),
      );
    }
  }
}
function details(g, i, t, p) {
  if(i === 0 || i === 1) {
    for(let k = 0; k < 3; k++) {
      const a = 2.1 * k + 0.36 * t + 1;
      glint(
        g,
        Math.cos(a),
        Math.sin(a),
        0.038 + (0.084 + p * 0.088) * (0.5 + 0.5 * Math.sin(3 * t + k)),
        tones[i],
      );
    }
  }
  if(i === 3) {
    for(let k = 0; k < 3; k++) {
      const a = t * 0.65 + k * 2.09;
      g.save();
      g.rotate(a);
      arc(g, 1.13, 0.99, 0, 1.13, "#a9eaffab", 0.011);
      const intensity =
        0.11 + 0.88 * Math.pow(0.5 + 0.5 * Math.sin(t * 3 + k), 5);
      g.globalAlpha = intensity;
      g.beginPath();
      g.moveTo(0.23, -0.55);
      g.lineTo(0.53, -0.36);
      g.lineTo(0.46, -0.31);
      g.lineTo(0.91, -0.08);
      g.lineTo(0.81, 0.01);
      g.lineTo(1.36, 0.17);
      g.strokeStyle = "#52bdff";
      g.shadowColor = "#55bdff";
      g.shadowBlur = 7;
      g.lineWidth = 0.019;
      g.stroke();
      g.strokeStyle = "#fff";
      g.lineWidth = 0.007;
      g.stroke();
      g.restore();
    }
  }
  if(i === 2 || i === 7) {
    for(let k = 0; k < 16; k++) {
      const q = (t * (0.4 + rand(k) * 0.31) + rand(k + 11)) % 1;
      const a = k * 2.4 + q * 0.22,
        d = 1 + q * 0.61;
      g.globalAlpha = 1 - q;
      dot(
        g,
        d * Math.cos(a),
        d * Math.sin(a),
        0.02 + rand(k) * 0.029,
        i === 2 ? "#ffb94a" : "#fff6ab",
      );
    }
    g.globalAlpha = 1;
  }
  if(i === 1 || i === 6 || i === 7 || i === 5) {
    g.save();
    g.globalCompositeOperation = "lighter";
    for(let n = 0; n < 52; n++) {
      const a = n * 2.4 + t * (0.13 + rand(n) / 5),
        r = 1 + rand(n + 51) * 0.39;
      let x = r * Math.cos(a),
        y = r * Math.sin(a);
      if(i === 6 || i === 5) {
        y *= i === 6 ? 0.2 : 0.31;
        y -= x * (i === 6 ? 0.32 : 0.54);
        if(x * x + y * y < 1) continue;
      }
      g.globalAlpha =
        (0.31 + 0.6 * rand(n)) * (0.49 + 0.49 * Math.sin(t * 1.6 + n));
      if(n % 9 === 2) glint(g, x, y, 0.052, tones[i]);
      else dot(g, x, y, 0.004 + 0.009 * rand(n + 2), tones[i]);
    }
    g.restore();
  }
  if(p > 0.01)
    glow(
      g,
      -0.45,
      -0.47,
      0.68,
      tones[i] +
        Math.floor(88 * p)
          .toString(16)
          .padStart(2, "0"),
    );
}
// Cache a per-pixel inverse projection and lighting. Spin longitude, never the lighting.
function renderer(node, i, large = false) {
  if(i === 2 || i === 4) return domainRenderer(node, i === 2, large);
  const g = node.getContext("2d") ,
    n = large ? 352 : (node.width >= 360 ? 176 : 136),
    N = n * n;
  const globe = document.createElement("canvas");
  globe.width = globe.height = n;
  const c = globe.getContext("2d") ,
    img = c.createImageData(n, n),
    pix = img.data;
  const uv = new Int32Array(N),
    shade = new Float32Array(N),
    edge = new Float32Array(N),
    spec = new Float32Array(N);
  const axis = [0.32, -0.36, -0.2, 0.22, 0.25, -0.34, 0.32, 0.05][i],
    co = Math.cos(axis),
    si = Math.sin(axis);
  const rgb = tones[i]
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16));
  for(let j = 0; j < N; j++) {
    const x = (((j % n) + 0.5) * 2) / n - 1,
      y = ((Math.floor(j / n) + 0.5) * 2) / n - 1,
      r = x * x + y * y;
    if(r > 1) continue;
    const z = Math.sqrt(1 - r);
    const lon = Math.atan2(x * co - y * si, z),
      lat = Math.asin(y * co + x * si);
    uv[j] =
      (Math.floor((lat / Math.PI + 0.5) * 512) << 10) |
      (Math.floor((lon / tau + 0.5) * 1024) & 1023);
    const l = clamp(-0.58 * x - 0.55 * y + 0.59 * z);
    shade[j] = i === 7 ? 0.96 + 0.18 * z : 0.115 + 1.09 * l;
    edge[j] = (1 - z) ** 2.65;
    spec[j] =
      Math.pow(clamp(-0.33 * x - 0.32 * y + 0.887 * z), 32) *
      (i === 4 ? 140 : i === 3 ? 113 : i === 1 ? 75 : 27);
    pix[4 * j + 3] = 255 * clamp((1 - r) * n * 0.39);
  }
  let source,
    angle = 0,
    last = -1,
    prevPower = 0,
    prevTime = 0,
    disposed = false;
  function draw(t, power, turn) {
    prevTime = t;
    prevPower = power;
    if(turn !== undefined) angle = turn;
    else if(last >= 0)
      angle += (t - last) * (1 / 120 + power * 0.016) * (i === 4 ? -1 : 1);
    last = t;
    if(!source) return;
    const shift = Math.floor(angle * 1024),
      drift = Math.floor(t * 6) * 4,
      phase = 0.5 + 0.5 * Math.sin(t * 1.8);
    for(let j = 0; j < N; j++) {
      const q = j * 4;
      if(!pix[q + 3]) continue;
      const sample = ((uv[j] & ~1023) | ((uv[j] + shift) & 1023)) * 4;
      let light = shade[j];
      const ridge = source[sample + 1] - source[(sample + 5) & 2097151];
      if(i === 0 || i === 6 || i === 5)
        light += Math.min(0.19, Math.max(-0.14, ridge * 0.0022)) * light;
      if(i === 1)
        light += Math.pow(source[sample + 2] / 255, 5) * (0.095 + 0.19 * phase);
      if(i === 7)
        light += (0.13 * source[((sample + drift) & 2097151) + 1]) / 255 - 0.06;
      const rim = edge[j],
        shine =
          spec[j] +
          rim * 91 +
          (i === 3 || i === 5
            ? Math.max(
                0,
                source[((sample + drift) & 2097151) + 2] - (i === 5 ? 97 : 170),
              ) *
              0.48 *
              light
            : 0);
      pix[q] = source[sample] * light + shine + rim * rgb[0] * 0.42;
      pix[q + 1] = source[sample + 1] * light + shine + rim * rgb[1] * 0.42;
      pix[q + 2] = source[sample + 2] * light + shine + rim * rgb[2] * 0.42;
    }
    c.putImageData(img, 0, 0);
    const scale = node.width / 4;
    g.setTransform(scale, 0, 0, scale, node.width / 2, node.height / 2);
    g.clearRect(-2, -2, 4, 4);
    const tint = tones[i];
    glow(
      g,
      0,
      0,
      1.54 + power * 0.33,
      tint + (i === 7 || i === 2 ? "ff" : "b5"),
    );
    rim(g, i, t, power);
    orbit(g, i, t, false, power);
    colony(g, +node.dataset.city, +node.dataset.sphere, t, false, angle)
    g.drawImage(globe, -1, -1, 2, 2);
    arc(g, 1, 1, 0, tau, tint + "dc", 0.016);
    orbit(g, i, t, true, power);
    details(g, i, t, power);
    colony(g, +node.dataset.city, +node.dataset.sphere, t, true, angle)
  }
  texture(i)
    .then((bytes) => {
      if(!disposed) {
        source = bytes;
        node.dataset.ready = "yes";
        draw(prevTime, prevPower, angle);
      }
    })
    .catch(() => {
      node.dataset.ready = "error";
    });
  return {
    draw,
    free() {
      disposed = true;
    },
  };
}

export {renderer}
