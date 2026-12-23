const file = document.getElementById("file");
const fileLabel = document.getElementById("file-label");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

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

    data = new Uint8Array(analyzer.frequencyBinCount);

    console.log(data);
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

  for (let i = 0; i < data.length; i++) {
    const height = (data[i] / 255) * maxHeight;
    const x = i * barWidth;
    const w = barWidth - 1;

    ctx.fillStyle = `hsl(${(i / data.length) * 360 + 5}, 80%, 60%)`;

    // Bottom: rises up from the bottom edge
    ctx.fillRect(x, canvas.height - height, w, height);

    // Top: 180° rotated duplicate, hangs down from the top edge
    // (mirrored horizontally so low notes line up with high notes)
    ctx.fillRect(canvas.width - x - w, 0, w, height);
  }

  requestAnimationFrame(draw);
}
