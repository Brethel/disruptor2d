import { WIDTH, HEIGHT, PARCELS } from '../game-session.js';

export function createCanvasRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;

  function clear() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#151d27';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  function drawArena() {
    ctx.strokeStyle = '#5b7386';
    ctx.lineWidth = 3;
    ctx.strokeRect(9, 9, WIDTH - 18, HEIGHT - 18);
    ctx.fillStyle = '#8ba4b6';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('YARD / SECTOR 04', 22, 30);
  }

  function rect(x, y, w, h, fill, stroke) {
    ctx.fillStyle = fill;
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.strokeRect(x - w / 2, y - h / 2, w, h);
    }
  }

  function render(snapshot) {
    clear();
    drawArena();
    for (const parcel of snapshot.parcels) rect(parcel.x, parcel.y, 16, 16, '#ffcb66', '#ffefbd');
    for (const bot of snapshot.bots) rect(bot.x, bot.y, 30, 30, `#${bot.color.toString(16).padStart(6, '0')}`, '#ffe5df');
    rect(snapshot.player.x, snapshot.player.y, 26, 26, '#71e2bd', '#e5fff7');

    // HUD (canvas for simplicity)
    ctx.fillStyle = '#f5f7fa';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`PARCELS ${snapshot.score}/${PARCELS.length}   LIVES ${snapshot.lives}   ${snapshot.remaining}s   BEST ${snapshot.bestScore}   ${snapshot.audioEnabled ? 'audio on' : 'muted'}`, WIDTH - 22, 30);
    ctx.textAlign = 'left';

    // message
    ctx.fillStyle = '#11151bcc';
    const msg = snapshot.message || '';
    ctx.font = '14px system-ui, sans-serif';
    const mw = ctx.measureText(msg).width;
    const mx = (WIDTH - mw) / 2 - 10;
    ctx.fillRect(mx, HEIGHT - 46, mw + 20, 28);
    ctx.fillStyle = '#d8e2e9';
    ctx.textAlign = 'center';
    ctx.fillText(msg, WIDTH / 2, HEIGHT - 27);
    ctx.textAlign = 'left';

    if (snapshot.overlay) {
      ctx.fillStyle = '#11151be8';
      ctx.fillRect(WIDTH / 2 - 220, HEIGHT / 2 - 52, 440, 104);
      ctx.fillStyle = '#ffffff';
      ctx.font = '30px system-ui, sans-serif';
      ctx.textAlign = 'center';
      const lines = snapshot.overlay.split('\n');
      lines.forEach((line, i) => ctx.fillText(line, WIDTH / 2, HEIGHT / 2 - 10 + i * 34));
      ctx.textAlign = 'left';
    }
  }

  return { render, canvas, ctx, width: WIDTH, height: HEIGHT };
}
