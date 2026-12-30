import { WIDTH, HEIGHT } from '../survivor-session.js';

export function createSurvivorRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = WIDTH; canvas.height = HEIGHT;

  function render(s) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#11161d';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.strokeStyle = '#384656';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, WIDTH - 16, HEIGHT - 16);

    // bullets
    ctx.fillStyle = '#ffe08a';
    for (const b of s.bullets) ctx.fillRect(b.x - 3, b.y - 3, 6, 6);

    // enemies
    for (const e of s.enemies) {
      ctx.fillStyle = '#ff6b6b';
      ctx.fillRect(e.x - 11, e.y - 11, 22, 22);
      ctx.strokeStyle = '#ffd2d2';
      ctx.strokeRect(e.x - 11, e.y - 11, 22, 22);
    }

    // player
    ctx.fillStyle = '#7cf2c8';
    ctx.fillRect(s.player.x - 12, s.player.y - 12, 24, 24);
    ctx.strokeStyle = '#eafff8';
    ctx.strokeRect(s.player.x - 12, s.player.y - 12, 24, 24);

    // hud
    ctx.fillStyle = '#f5f7fa';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`HP ${s.hp}   KILLS ${s.kills}   SCORE ${s.score}   BEST ${s.bestScore}   BODIES ${1 + s.enemies.length + s.bullets.length}   ${s.audioEnabled ? 'audio on' : 'muted'}`, 20, 28);

    ctx.textAlign = 'center';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#11151bcc';
    const msg = s.message || '';
    const mw = ctx.measureText(msg).width;
    ctx.fillRect((WIDTH - mw) / 2 - 10, HEIGHT - 44, mw + 20, 28);
    ctx.fillStyle = '#d8e2e9';
    ctx.fillText(msg, WIDTH / 2, HEIGHT - 25);

    if (s.overlay) {
      ctx.fillStyle = '#11151be8';
      ctx.fillRect(WIDTH / 2 - 220, HEIGHT / 2 - 58, 440, 116);
      ctx.fillStyle = '#fff';
      ctx.font = '30px system-ui, sans-serif';
      const lines = s.overlay.split('\n');
      lines.forEach((line, i) => ctx.fillText(line, WIDTH / 2, HEIGHT / 2 - 14 + i * 34));
    }
    ctx.textAlign = 'left';
  }

  return { render, canvas, width: WIDTH, height: HEIGHT };
}
