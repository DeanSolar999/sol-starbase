export const lightProfiles = [
    {
        speed: 0.78,
        stars: 52,
        tail: 19,
        jet: "#ffe6a9",
        tint: [
            1,
            0.65,
            0.46
        ]
    },
    {
        speed: 1.32,
        stars: 16,
        tail: 27,
        jet: "#f3fcff",
        tint: [
            0.43,
            0.79,
            1
        ]
    },
    {
        speed: 1.08,
        stars: 75,
        tail: 24,
        jet: "#ffb65d",
        tint: [
            1,
            0.29,
            0.07
        ]
    },
    {
        speed: 0.94,
        stars: 164,
        tail: 20,
        jet: "#79eaff",
        tint: [
            0.48,
            0.42,
            1
        ]
    },
    {
        speed: 0.54,
        stars: 107,
        tail: 12,
        jet: "#77ffcf",
        tint: [
            0.1,
            1,
            0.78
        ]
    }
];
const tau = 2 * Math.PI;
const rand = (n)=>{
    const v = Math.sin(n * 17.7 + 4.1) * 7921;
    return v - Math.floor(v);
};
export function atmosphere(canvas) {
    const g = canvas.getContext("2d");
    let w = 0, h = 0;
    const plates = Array.from(canvas.parentElement.querySelectorAll(".plate"));
    const maps = [];
    let lastFrame = -1, lastPhase = -1;
    function resize() {
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        lastFrame = -1;
        const viewing = canvas.closest(".atlas")?.getAttribute("data-panorama") === "true";
        plates.forEach((plate, i)=>{
            const aspect = i === 3 ? 2060 / 763 : 2079 / 756;
            const width = Math.max(w, aspect * h), height = width / aspect;
            const anchor = [
                0.164,
                0.34,
                0.175,
                0.519,
                0.118
            ][i];
            const narrow = w / h < 1.08;
            const dest = (narrow ? [
                0.49,
                0.41,
                0.5,
                0.5,
                viewing ? 0.205 : 0.5
            ] : [
                0.13,
                0.45,
                0.18,
                0.56,
                0.117
            ])[i];
            const x = Math.max(w - width, Math.min(0, w * dest - width * anchor));
            const y = (h - height) * [
                0.52,
                0.44,
                0.43,
                0.14,
                0.24
            ][i];
            maps[i] = {
                width,
                height,
                x,
                y
            };
            plate.style.backgroundPosition = x + "px " + y + "px";
        });
        const d = Math.min(1.5, devicePixelRatio);
        canvas.width = Math.round(w * d);
        canvas.height = Math.round(h * d);
        g.setTransform(d, 0, 0, d, 0, 0);
    }
    function halo(x, y, r, rgb, opacity) {
        const grad = g.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, "rgba(" + rgb + "," + opacity + ")");
        grad.addColorStop(1, "rgba(" + rgb + ",0)");
        g.fillStyle = grad;
        g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function solarLight(t, phase) {
        const frame = maps[phase];
        const x = frame.x + frame.width * [
            0.164,
            0.023,
            0.273
        ][phase];
        const y = frame.y + frame.height * [
            0.619,
            0.017,
            0.55
        ][phase];
        g.save();
        g.translate(x, y);
        g.globalCompositeOperation = "lighter";
        const gold = phase === 2 ? "255,100,34" : "255,217,146";
        halo(0, 0, 105 + 23 * Math.sin(1.8 * t), phase === 1 ? "144,218,255" : gold, 0.26 + 0.12 * Math.cos(t * 2.1));
        if (phase !== 1) {
            g.scale(1, 0.031);
            halo(0, 0, 190 + 65 * Math.sin(t * 1.8), gold, 0.59);
            g.scale(1, 1 / 0.031);
        }
        if (phase !== 2) {
            const r = h * 1.2;
            const beam = g.createLinearGradient(0, 0, r, 0);
            beam.addColorStop(0, "#fff8d449");
            beam.addColorStop(1, "#f6ffff00");
            g.fillStyle = beam;
            for(let i = 0; i < 10; i++){
                g.save();
                g.rotate((phase === 1 ? 0.13 : -2.63) + i * (phase === 1 ? 0.115 : 0.26) + 0.05 * Math.sin(t * 0.85 + 0.42 * i));
                g.globalAlpha = 0.16 + 0.25 * Math.pow(Math.sin(t * 0.76 + i), 2);
                g.beginPath();
                g.moveTo(0, 0);
                g.lineTo(r, -r * 0.03);
                g.lineTo(r, r * (0.02 + 0.07 * rand(i)));
                g.fill();
                g.restore();
            }
        }
        g.restore();
    }
    function dawn(t) {
        g.strokeStyle = "#472139dc";
        g.lineWidth = 1.5;
        const x = (t * 0.048 + 0.12) % 1 * (w + 200) - 65;
        for(let i = 0; i < 9; i++){
            const row = Math.ceil(i / 2), v = i % 2 ? 1 : -1;
            g.save();
            g.translate(x - row * 18, h * (0.34 + 0.055 * Math.sin(0.84 * t)) + v * row * 8 + rand(i) * 6);
            const a = (w < 600 ? 0.68 : 1) * (0.6 + rand(4 + i) * 0.65);
            g.scale(a, a);
            g.rotate(-0.17);
            const beat = 5 * Math.sin(t * 5 + i * 1.9);
            g.beginPath();
            g.moveTo(-8, beat);
            g.quadraticCurveTo(-4, -3, 0, 1);
            g.quadraticCurveTo(3, -4, 8, beat);
            g.stroke();
            g.restore();
        }
    }
    function daylight(t) {
        const x = (0.15 + t * 0.06) % 1 * (w + 140) - 70, y = h * (0.25 + 0.14 * Math.sin(x / w * 5.9 - 0.65));
        g.save();
        g.translate(x, y);
        g.rotate(-0.25 + 0.22 * Math.sin(t * 0.72));
        const s = w < 600 ? 0.61 : 0.93;
        g.scale(s, s);
        g.fillStyle = "#f5c87f";
        g.fillRect(-33, -1, 66, 2);
        for (const side of [
            -1,
            1
        ]){
            g.save();
            g.scale(side, 1);
            g.fillStyle = "#0c2854";
            g.strokeStyle = "#beeaff";
            g.lineWidth = 1.2;
            g.fillRect(12, -8, 29, 16);
            g.strokeRect(12, -8, 29, 16);
            g.fillStyle = "#5782c7";
            for(let i = 0; i < 5; i++)g.fillRect(16 + i * 5, -7, 1, 14);
            g.fillRect(13, -0.5, 27, 1);
            g.restore();
        }
        g.fillStyle = "#b37636";
        g.fillRect(-8, -9, 16, 18);
        g.fillStyle = "#ffe2a0";
        g.fillRect(-7, -9, 14, 10);
        g.fillStyle = "#e6f6ff";
        g.beginPath();
        g.arc(0, -14, 8, 0, Math.PI);
        g.fill();
        halo(39, -6, 23, "255,255,255", Math.pow(Math.max(0, Math.sin(t * 2.7)), 4));
        g.restore();
    }
    function showers(t, sunset) {
        const c = sunset ? "255,172,79" : "191,234,255";
        for(let i = 0; i < (sunset ? 4 : 6); i++){
            const q = t * (sunset ? 0.22 : 0.28) + i * 0.371, u = q % 1;
            if (u > 0.41) continue;
            const a = u / 0.41, mag = rand(6 + i + Math.floor(q) * 13), len = (0.2 + mag * 0.3) * Math.min(w, 960);
            const x = (0.18 + rand(13 * i + Math.floor(q)) * 0.92) * w - len * a, y = (0.02 + rand(i + 7) * 0.45) * h + len * 0.49 * a;
            g.save();
            g.translate(x, y);
            g.rotate(-0.45);
            g.globalAlpha = Math.sin(Math.PI * a);
            const beam = g.createLinearGradient(0, 0, len * 0.55, 0);
            beam.addColorStop(0, "white");
            beam.addColorStop(0.12, "rgba(" + c + ",.78)");
            beam.addColorStop(1, "rgba(" + c + ",0)");
            g.fillStyle = beam;
            g.beginPath();
            g.moveTo(0, -1.6);
            g.lineTo(len * 0.55, 0);
            g.lineTo(0, 1.6);
            g.fill();
            halo(0, 0, 15, c, 0.85);
            g.fillStyle = "white";
            g.beginPath();
            g.arc(0, 0, 2, 0, tau);
            g.fill();
            g.restore();
        }
    }
    const veil = document.createElement("canvas");
    const buffer = veil.getContext("2d");
    let surface;
    [
        "#6d80f1",
        "#3989f8"
    ].forEach((top, band)=>{
        const ramp = buffer.createLinearGradient(0, 0, 256, 0);
        ramp.addColorStop(0, top + "00");
        ramp.addColorStop(0.28, top + "24");
        ramp.addColorStop(0.65, band ? "#087bd05b" : "#08dc9974");
        ramp.addColorStop(0.85, band ? "#0ad9ce88" : "#30ff969f");
        ramp.addColorStop(0.92, band ? "#76fdfba0" : "#a1f8c3bc");
        ramp.addColorStop(0.96, band ? "#29eedd52" : "#44f9b959");
        ramp.addColorStop(1, "#18ffc300");
        buffer.fillStyle = ramp;
        buffer.fillRect(0, band, 256, 1);
    });
    const ramps = buffer.getImageData(0, 0, 256, 2).data;
    const palettes = [
        ramps.subarray(0, 1024),
        ramps.subarray(1024)
    ];
    function curtains(t, moonX, moonY) {
        const cols = Math.min(512, Math.ceil(w / 2)), rows = Math.min(288, Math.ceil(h / 2));
        if (!surface || surface.width !== cols || surface.height !== rows) {
            veil.width = cols;
            veil.height = rows;
            surface = buffer.createImageData(cols, rows);
        }
        const pixels = surface.data;
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = "medium";
        for(let band = 0; band < 2; band++){
            pixels.fill(0);
            const colors = palettes[band];
            for(let x = 0; x < cols; x++){
                const f = (x + 0.5) / cols, q = f * (w / h > 1.2 ? 10 : 6) + band * 1.41 + t * 0.24;
                const p = q + 0.38 * Math.sin(q * 1.71 - t * 0.45) + 0.19 * Math.cos(q * 2.9 + t * 0.3);
                const y = 0.56 - 0.3 * f + 0.122 * band + 0.057 * Math.sin(p) + 0.039 * Math.cos(p * 2.7 - t * 0.28) + 0.011 * Math.sin(5 * p + t * 0.32);
                const length = 0.255 + 0.13 * (1 + Math.cos(p * 0.88 + t * 0.29)) + 0.023 * Math.sin(q * 2.3 + t * 0.38);
                const sheen = 0.79 + 0.13 * Math.sin(p * 4.1 + t * 0.76) + 0.08 * Math.cos(q * 7.6 - t * 0.61);
                const gap = Math.min(1, Math.hypot(f * w - moonX, (y * h - moonY) * 0.55) / (h * 0.21));
                const strength = gap * gap * (3 - 2 * gap) * sheen * (band ? 0.47 : 0.68) * (0.69 + 0.31 * Math.cos(p * 1.27 + t * 0.47));
                const start = (y - length) * rows, span = length * rows, end = Math.min(rows, Math.ceil(y * rows));
                for(let row = Math.max(0, Math.floor(start)); row < end; row++){
                    const k = Math.max(0, Math.min(255, Math.floor((row + 0.5 - start) * 256 / span))) * 4;
                    const dest = (row * cols + x) * 4;
                    pixels[dest] = colors[k];
                    pixels[dest + 1] = colors[k + 1];
                    pixels[dest + 2] = colors[k + 2];
                    pixels[dest + 3] = colors[k + 3] * strength;
                }
            }
            buffer.putImageData(surface, 0, 0);
            g.drawImage(veil, 0, 0, w, h);
        }
    }
    function aurora(t) {
        g.save();
        g.globalCompositeOperation = "lighter";
        const m = maps[4], moonX = m.x + 0.118 * m.width, moonY = m.y + 0.25 * m.height;
        const unit = Math.min(w, h);
        halo(moonX, moonY, 0.19 * h, "160,216,255", 0.11 + 0.036 * Math.sin(t * 0.94));
        curtains(t, moonX, moonY);
        g.restore();
        g.save();
        for(let i = 0; i < 36; i++){
            const v = rand(i + 21), x = w * (0.39 + 0.18 * Math.sin(t * 0.29 + v * 9) + 0.32 * v), y = h * (0.883 + 0.106 * v);
            g.globalAlpha = 0.075 + 0.093 * Math.sin(t * 0.8 + i) ** 2;
            g.fillStyle = "#61ffdf";
            g.fillRect(x, y, unit * 0.056 * rand(i), 0.8);
        }
        g.restore();
    }
    function pinpoints(t, phase) {
        const m = maps[phase], n = phase === 3 ? 137 : 64;
        g.save();
        for(let i = 0; i < n; i++){
            const x = rand(i + 58) * w, y = rand(i + 387) * h * (phase === 4 ? 0.68 : 1), s = rand(i + 14);
            g.globalAlpha = 0.14 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * (0.46 + s) + i * 2.4), 3);
            g.fillStyle = i % 4 ? "#ccf2ff" : "#ffe8b3";
            g.beginPath();
            g.arc(x, y, 0.35 + s * 0.93, 0, tau);
            g.fill();
            if (i % 18 === 0) {
                halo(x, y, 11, "154,213,255", 0.34);
                g.fillRect(x - 4, y - 0.4, 8, 0.8);
                g.fillRect(x - 0.35, y - 4, 0.7, 8);
            }
        }
        if (phase === 3) {
            g.globalAlpha = 1;
            const x = m.x + m.width * 0.52, y = m.y + m.height * 0.183;
            halo(x, y, h * 0.14, "255,188,132", 0.19 + 0.09 * Math.sin(t * 0.9));
            g.translate(x, y);
            g.rotate(-0.44);
            g.scale(1, 0.29);
            for(let j = 0; j < 3; j++){
                g.rotate(tau / 3);
                g.beginPath();
                for(let k = 0; k < 90; k++){
                    const r = h * (0.004 + k * 0.0014), a = -k * 0.053 + t * 0.044;
                    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
                }
                g.lineWidth = 1.4;
                g.strokeStyle = "#ffedcb4a";
                g.stroke();
            }
        }
        g.restore();
    }
    function paint(t, phase) {
        if (!w || !h) return;
        if (phase === lastPhase && t >= lastFrame && t - lastFrame < 0.038) return;
        lastFrame = t;
        lastPhase = phase;
        g.clearRect(0, 0, w, h);
        if (phase >= 3) pinpoints(t, phase);
        if (phase < 3) solarLight(t, phase);
        if (phase === 0) dawn(t);
        if (phase === 1) daylight(t);
        if (phase === 2 || phase === 3) showers(t, phase === 2);
        if (phase === 4) aurora(t);
        if (phase !== 2 && phase !== 0 && phase !== 4) return;
        const fire = phase === 2;
        g.fillStyle = fire ? "#ffcd78" : phase === 0 ? "#fff4bd" : "#c8fff7";
        for(let i = 0; i < (w < 600 ? 42 : 92); i++){
            const a = rand(i), v = fire ? 48 : phase === 4 ? 9 : 20;
            const x = (w * rand(i + 220) + t * v * 0.65 + 16 * Math.sin(t + i) + w) % w;
            const y = h - (rand(i + 35) * h + t * v * (0.51 + a)) % h;
            g.globalAlpha = 0.18 + 0.66 * Math.pow(Math.sin(t * (0.7 + a) + i), 2);
            g.beginPath();
            g.ellipse(x, y, 0.55 + a, fire ? 1.4 + a * 2 : 0.55 + a, 0.57, 0, tau);
            g.fill();
        }
        g.globalAlpha = 1;
    }
    return {
        resize,
        paint
    };
}
