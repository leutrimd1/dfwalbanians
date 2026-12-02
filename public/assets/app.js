const canvas = document.getElementById('preview-canvas');
const form = document.getElementById('caption-form');
const templateSelect = document.getElementById('template');
const topInput = document.getElementById('top-text');
const bottomInput = document.getElementById('bottom-text');
const downloadButton = document.getElementById('download');
const toast = document.getElementById('toast');
const year = document.getElementById('year');

const W = 1080;
const H = 1080;
const FONT = '"Arial Black", "Helvetica Neue", Impact, system-ui, sans-serif';

const context = canvas.getContext('2d');
const eagles = {};

for (const [key, src] of [
  ['black', 'assets/eagle.svg'],
  ['light', 'assets/eagle-light.svg'],
]) {
  const image = new Image();
  image.addEventListener('load', render);
  image.src = src;
  eagles[key] = image;
}

const TEMPLATES = {
  kuqzi: {
    ink: '#fffaf0',
    outline: '#0c0b0b',
    eagle: 'black',
    eagleAlpha: 0.14,
    paint() {
      const gradient = context.createLinearGradient(0, 0, W, H);
      gradient.addColorStop(0, '#d21f2b');
      gradient.addColorStop(1, '#8f1119');
      context.fillStyle = gradient;
      context.fillRect(0, 0, W, H);

      context.save();
      context.globalAlpha = 0.12;
      context.fillStyle = '#0c0b0b';
      for (let x = -H; x < W + H; x += 180) {
        context.save();
        context.translate(x, 0);
        context.rotate(-0.42);
        context.fillRect(0, -200, 64, H + 400);
        context.restore();
      }
      context.restore();
    },
  },
  byrek: {
    ink: '#17120c',
    outline: '#fffaf0',
    eagle: 'black',
    eagleAlpha: 0.1,
    paint() {
      const gradient = context.createLinearGradient(0, 0, W, H);
      gradient.addColorStop(0, '#f3d49b');
      gradient.addColorStop(1, '#d99f51');
      context.fillStyle = gradient;
      context.fillRect(0, 0, W, H);

      context.lineWidth = 3;
      for (let y = 60; y < H; y += 62) {
        context.beginPath();
        for (let x = -20; x <= W + 20; x += 30) {
          const wave = Math.sin((x + y) / 90) * 7;
          if (x === -20) context.moveTo(x, y + wave);
          else context.lineTo(x, y + wave);
        }
        context.strokeStyle = 'rgba(120, 72, 20, 0.22)';
        context.stroke();
        context.strokeStyle = 'rgba(255, 250, 240, 0.28)';
        context.stroke();
      }

      context.fillStyle = 'rgba(120, 72, 20, 0.18)';
      for (let i = 0; i < 60; i += 1) {
        const x = (i * 197) % W;
        const y = (i * 331) % H;
        context.beginPath();
        context.ellipse(x, y, 15, 3, i, 0, Math.PI * 2);
        context.fill();
      }
    },
  },
  raki: {
    ink: '#fffaf0',
    outline: '#0c0b0b',
    eagle: 'light',
    eagleAlpha: 0.12,
    paint() {
      const gradient = context.createLinearGradient(0, 0, W, H);
      gradient.addColorStop(0, '#23513a');
      gradient.addColorStop(1, '#0f2419');
      context.fillStyle = gradient;
      context.fillRect(0, 0, W, H);

      context.save();
      context.globalAlpha = 0.09;
      context.fillStyle = '#fffaf0';
      context.beginPath();
      context.ellipse(W * 0.5, H * 0.44, W * 0.34, H * 0.3, -0.18, 0, Math.PI * 2);
      context.fill();
      context.restore();

      for (let i = 0; i < 28; i += 1) {
        const x = (i * 271 + 90) % W;
        const y = (i * 173 + 140) % H;
        const r = 6 + ((i * 13) % 26);
        context.beginPath();
        context.arc(x, y, r, 0, Math.PI * 2);
        context.fillStyle = `rgba(255, 250, 240, ${0.05 + (i % 4) * 0.025})`;
        context.fill();
      }
    },
  },
  dasma: {
    ink: '#17120c',
    outline: '#fffaf0',
    eagle: 'black',
    eagleAlpha: 0.08,
    paint() {
      context.fillStyle = '#fffaf0';
      context.fillRect(0, 0, W, H);

      const colors = ['#d21f2b', '#e5a93d', '#0c0b0b'];
      for (let i = 0; i < 90; i += 1) {
        const x = (i * 157 + 40) % W;
        const y = (i * 241 + 30) % H;
        context.save();
        context.translate(x, y);
        context.rotate((i % 8) * 0.5);
        context.globalAlpha = 0.22;
        context.fillStyle = colors[i % colors.length];
        if (i % 3 === 0) {
          context.beginPath();
          context.arc(0, 0, 7, 0, Math.PI * 2);
          context.fill();
        } else {
          context.fillRect(-9, -3, 18, 6);
        }
        context.restore();
      }
    },
  },
};

function wrapText(text, maxWidth) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width <= maxWidth || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function fitText(text, maxWidth, maxLines) {
  const value = text.trim().toUpperCase();
  if (!value) return null;

  for (let size = 136; size >= 44; size -= 4) {
    context.font = `900 ${size}px ${FONT}`;
    const lines = wrapText(value, maxWidth);
    if (lines.length <= maxLines && lines.every((line) => context.measureText(line).width <= maxWidth)) {
      return { size, lines };
    }
  }

  context.font = `900 44px ${FONT}`;
  return { size: 44, lines: wrapText(value, maxWidth).slice(0, maxLines) };
}

function drawCaption(text, position, template) {
  const layout = fitText(text, W - 150, 3);
  if (!layout) return;

  const lineHeight = layout.size * 1.04;
  const blockHeight = (layout.lines.length - 1) * lineHeight;
  const firstBaseline = position === 'top' ? 100 + layout.size : H - 150 - blockHeight;

  context.font = `900 ${layout.size}px ${FONT}`;
  context.textAlign = 'center';
  context.lineJoin = 'round';
  context.miterLimit = 2;
  context.lineWidth = Math.max(7, layout.size * 0.09);
  context.strokeStyle = template.outline;
  context.fillStyle = template.ink;

  layout.lines.forEach((line, index) => {
    const y = firstBaseline + index * lineHeight;
    context.strokeText(line, W / 2, y);
    context.fillText(line, W / 2, y);
  });
}

function drawStamp(template) {
  const image = eagles[template.eagle];
  if (!image?.complete || !image.naturalWidth) return;

  context.save();
  context.globalAlpha = template.eagleAlpha;
  context.translate(W - 200, H - 200);
  context.rotate(-0.18);
  context.drawImage(image, -90, -90, 180, 180);
  context.restore();

  context.save();
  context.globalAlpha = 0.72;
  context.fillStyle = template.ink;
  context.font = `800 26px ${FONT}`;
  context.textAlign = 'left';
  context.fillText('DFWALBANIANS.ORG', 52, H - 44);
  context.restore();
}

function render() {
  if (!context) return;
  const template = TEMPLATES[templateSelect.value] ?? TEMPLATES.kuqzi;

  context.clearRect(0, 0, W, H);
  template.paint();
  drawStamp(template);
  drawCaption(topInput.value, 'top', template);
  drawCaption(bottomInput.value, 'bottom', template);

  canvas.setAttribute('aria-label', `Caption preview: ${topInput.value || 'no top caption'} / ${bottomInput.value || 'no bottom caption'}`);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

let frame = 0;
function scheduleRender() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    render();
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  render();
  showToast('Updated. Now send it to someone who will call you.');
});

[templateSelect, topInput, bottomInput].forEach((control) => control.addEventListener('input', scheduleRender));

downloadButton.addEventListener('click', () => {
  render();
  canvas.toBlob((blob) => {
    if (!blob) {
      showToast('The download failed. Try again.');
      return;
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `dfwalbanians-${templateSelect.value}-${Date.now()}.png`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
    showToast('Downloaded. Deliver it personally if you have to.');
  }, 'image/png');
});

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.append(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    return copied;
  }
}

document.querySelectorAll('.copy').forEach((button) => {
  button.addEventListener('click', async () => {
    const card = button.closest('.card');
    const top = card?.querySelector('.caption-top')?.textContent ?? '';
    const bottom = card?.querySelector('.caption-bottom')?.textContent ?? '';
    const copied = await copyText(`${top}\n${bottom}`);
    showToast(copied ? 'Copied. Go start something.' : 'Could not copy. Select it manually.');
  });
});

if (year) year.textContent = new Date().getFullYear();

render();
if (document.fonts?.ready) document.fonts.ready.then(render);
