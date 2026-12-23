const file = document.getElementById("file");
const fileLabel = document.getElementById("file-label");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const MOCHA_COLORS = [
  "#f38ba8",
  "#fab387",
  "#f9e2af",
  "#a6e3a1",
  "#94e2d5",
  "#89dceb",
  "#b4befe",
  "#cba6f7",
];

let audioCtx;
let analyzer;
let data;

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const width = Math.floor(canvas.clientWidth * dpr);
  const height = Math.floor(canvas.clientHeight * dpr);

  if (width > 0 && height > 0 && (canvas.width !== width || canvas.height !== height)) {
    canvas.width = width;
    canvas.height = height;
  }
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();


file.onchange = () => {
  if (!file.files.length) return;

  fileLabel.textContent = file.files[0].name;
  audio.src = URL.createObjectURL(file.files[0]);
};

audio.onplay = () => {
  if (!audioCtx) {
    audioCtx = new AudioContext();

    const source = audioCtx.createMediaElementSource(audio);
    analyzer = audioCtx.createAnalyser();

    source.connect(analyzer);
    analyzer.connect(audioCtx.destination);

    analyzer.fftSize = 128;
    analyzer.smoothingTimeConstant = 0.7

    data = new Uint8Array(analyzer.frequencyBinCount);

  }

  audioCtx.resume();

  draw()
};

function draw() {
  resizeCanvas();
  analyzer.getByteFrequencyData(data);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const barWidth = canvas.width / data.length;
  const maxHeight = canvas.height / 2;
  const points = [];

  for (let i = 0; i < data.length; i++) {
    const height = (data[i] / 255) * maxHeight;
    const x = i * barWidth;
    const w = barWidth - 1;

    ctx.fillStyle = MOCHA_COLORS[Math.floor((i / data.length) * MOCHA_COLORS.length)];
    ctx.fillRect(x, canvas.height - height, w, height);
    ctx.fillRect(canvas.width - x - w, 0, w, height);
  }

  for (let i = 0; i < data.length; i++) {
    const bottomHeight = (data[i] / 255) * maxHeight;
    const topHeight = (data[data.length - 1 - i] / 255) * maxHeight;
    const x = i * barWidth + barWidth / 2;
    const y = (topHeight + (canvas.height - bottomHeight)) / 2;
    points.push({ x, y });
  }

  if (points.length > 1) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const xc = (points[i].x + points[i + 1].x) / 2;
      const yc = (points[i].y + points[i + 1].y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.strokeStyle = "#cdd6f4";
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }

  requestAnimationFrame(draw);
}
