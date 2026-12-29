// 옛날 필름 효과: 세로줄 긁힘, 점과 실 먼지, 거친 입자, 약한 깜빡임이 1초에 12번 바뀐다.
const R = Math.random, between = (a, b) => a + R() * (b - a);
export function createFilm(canvas, stage) {
  const c = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const grain = document.createElement('canvas'); grain.width = grain.height = 256;
  { const g = grain.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = R() < .5 ? 20 : 245; d.data[i] = v; d.data[i + 1] = v - 6; d.data[i + 2] = v - 16; d.data[i + 3] = R() * 15; } g.putImageData(d, 0, 0); }
  let w = 0, h = 0, on = false, last = 0, id = 0, lines = [];
  const size = () => { w = canvas.width = Math.ceil(innerWidth * .75); h = canvas.height = Math.ceil(innerHeight * .75); if (on) paint(); };
  const newLine = () => ({ x: R() * w, life: between(4, 26) | 0, dark: R() < .4, a: between(.12, .32), t: between(.5, 1.2), y: R() < .6 ? 0 : R() * h * .5, len: R() < .6 ? h : between(.3, .7) * h });
  function paint() {
    c.clearRect(0, 0, w, h);
    c.fillStyle = `rgba(38,28,20,${between(0, .025)})`; c.fillRect(0, 0, w, h); // 깜빡임은 눈이 아프지 않게 약하게
    const ox = R() * 256 | 0, oy = R() * 256 | 0; for (let y = -oy; y < h; y += 256) for (let x = -ox; x < w; x += 256) c.drawImage(grain, x, y);
    // 세로줄: 몇 장면 동안 조금씩 떨리다가 다른 자리로 바뀐다
    lines = lines.filter(l => --l.life > 0); while (lines.length < 1 || (lines.length < 3 && R() < .15)) lines.push(newLine());
    for (const l of lines) {
      l.x += between(-1.2, 1.2); c.strokeStyle = l.dark ? `rgba(30,20,14,${l.a})` : `rgba(255,248,232,${l.a})`; c.lineWidth = l.t; c.beginPath(); c.moveTo(l.x, l.y);
      for (let y = l.y; y < l.y + l.len; y += 60) c.lineTo(l.x + between(-.5, .5), y + 60); c.stroke();
    }
    // 점과 실 먼지
    for (let i = 0, n = between(2, 7); i < n; i++) { c.fillStyle = R() < .6 ? `rgba(26,18,12,${between(.2, .45)})` : `rgba(255,248,232,${between(.2, .5)})`; c.beginPath(); c.ellipse(R() * w, R() * h, between(.6, R() < .12 ? 5 : 2), between(.6, 2.2), R() * 3, 0, 7); c.fill(); }
    if (R() < .12) { const x = R() * w, y = R() * h; c.strokeStyle = 'rgba(26,18,12,.35)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + between(-24, 24), y + between(-24, 24), x + between(-24, 24), y + between(-24, 24), x + between(-30, 30), y + between(-30, 30)); c.stroke(); }
    if (!calm) stage.style.transform = R() < .12 ? `translateY(${between(-.8, .8).toFixed(1)}px)` : ''; // 필름이 살짝 튀는 떨림
  }
  function frame(now) { if (!on || calm) return; id = requestAnimationFrame(frame); if (now - last > 83) { last = now; paint(); } }
  addEventListener('resize', size);
  return { set(v) { on = v; document.body.classList.toggle('film', v); cancelAnimationFrame(id); stage.style.transform = ''; if (v) { size(); id = requestAnimationFrame(frame); } } };
}
