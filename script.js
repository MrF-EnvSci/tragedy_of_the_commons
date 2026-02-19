// Collapse threshold after harvest
const COLLAPSE_THRESHOLD = 2; // if population <= 2 right after harvest → game over

let population = 100; // start
let round = 1;
const maxRounds = 20;
const harvestHistory = []; // actual fish caught per round

function ui(){
  document.getElementById('popOut').textContent = Math.round(population);
  document.getElementById('roundOut').textContent = round;
}

function animateCatch(count){
  const river = document.getElementById('river');
  const n = Math.max(0, Math.min(8, count)); // cap visuals
  for(let i=0;i<n;i++){
    const el = document.createElement('div');
    el.className='fish catch';
    el.textContent='🐟';
    el.style.animationDelay = (i*90)+'ms';
    river.appendChild(el);
    setTimeout(()=> river.removeChild(el), 1200 + i*90);
  }
}

function drawChart(){
  const bars = document.getElementById('bars');
  const yTicks = document.getElementById('yTicks');
  const xTicks = document.getElementById('xTicks');
  bars.innerHTML = '';
  yTicks.innerHTML = '';
  xTicks.innerHTML = '';

  const x0 = 40, y0 = 200, x1 = 580, y1 = 20;
  const n = harvestHistory.length;
  const maxVal = Math.max(10, ...harvestHistory, 20);
  const barW = Math.max(6, Math.floor((x1 - x0 - 10) / Math.max(1, maxRounds)));

  for(let i=0;i<=4;i++){
    const val = Math.round((i/4)*maxVal);
    const y = y0 - (y0 - y1) * (i/4);
    const t = document.createElementNS('http://www.w3.org/2000/svg','text');
    t.setAttribute('x', '8');
    t.setAttribute('y', String(y+4));
    t.setAttribute('font-size','10');
    t.textContent = val;
    yTicks.appendChild(t);

    const gline = document.createElementNS('http://www.w3.org/2000/svg','line');
    gline.setAttribute('x1','40'); gline.setAttribute('x2','580');
    gline.setAttribute('y1', String(y)); gline.setAttribute('y2', String(y));
    gline.setAttribute('stroke', '#eef3fa');
    yTicks.appendChild(gline);
  }

  for(let i=0;i<n;i++){
    const v = harvestHistory[i];
    const h = (v/maxVal) * (y0 - y1);
    const x = x0 + 5 + i * ((x1 - x0)/maxRounds);
    const y = y0 - h;
    const rect = document.createElementNS('http://www.w3.org/2000/svg','rect');
    rect.setAttribute('x', String(x));
    rect.setAttribute('y', String(y));
    rect.setAttribute('width', String(barW));
    rect.setAttribute('height', String(h));
    rect.setAttribute('fill', '#1a6cff');
    rect.setAttribute('opacity','0.9');
    bars.appendChild(rect);

    const tx = document.createElementNS('http://www.w3.org/2000/svg','text');
    tx.setAttribute('x', String(x + barW/2 - 3));
    tx.setAttribute('y', '214');
    tx.setAttribute('font-size','9');
    tx.textContent = String(i+1);
    xTicks.appendChild(tx);
  }
}

function endGame(message){
  alert(message);
  document.getElementById('play').disabled = true;
}

function play(){
  if (population <= 0) {
    endGame('Game Over: The stock is already collapsed.');
    return;
  }

  const K = Math.max(20, Math.min(1000, Number(document.getElementById('K').value)));
  const r = Math.max(0.05, Math.min(1.5, Number(document.getElementById('r').value)));

  // Requested harvest
  const request = Math.max(0, Math.min(20, Number(document.getElementById('harvest').value)));

  // Actual catch cannot exceed current stock
  const actualCatch = Math.min(request, Math.floor(population));

  // Animate based on actual catch only
  animateCatch(actualCatch);

  // Record for chart (actual catch)
  harvestHistory.push(actualCatch);

  const eventEl = document.getElementById('event');
  const warnEl = document.getElementById('warning');
  eventEl.textContent = '';
  warnEl.textContent = '';

  // 1) Harvest actualCatch first
  population -= actualCatch;

  // 1a) Collapse check BEFORE any growth or recruitment
  if(population <= COLLAPSE_THRESHOLD){
    population = 0;
    ui();
    drawChart();
    endGame('Game Over: You over‑fished for too long and the stock collapsed (≤ 2 fish remaining).');
    return;
  }

  // 2) Logistic growth (only if not collapsed)
  const growth = r * population * (1 - population / K);
  population += growth;

  // 3) Background recruitment (allows overshoot if harvest is very low)
  const recruitment = 0.02 * K; // 2% of K each round
  population += recruitment;

  // 4) Overshoot crash
  if(population > K){
    population = 0.5 * K;
    eventEl.textContent = '⚠ Overshoot! Stock exceeded K → immediate collapse to 50% of K.';
  }

  // 5) Low‑stock warning
  if(population < 0.2 * K){
    warnEl.textContent = '⚠ WARNING: Population dangerously low (<20% of K).';
  }

  round++;
  ui();
  drawChart();

  if(round>maxRounds){
    endGame('Simulation Over! Final population: ' + Math.round(population));
  }
}

document.getElementById('play').addEventListener('click', play);
ui();
drawChart();
