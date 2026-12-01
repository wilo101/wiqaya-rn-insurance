// Records real-time screencast frames of the web render while clicking through screens.
const {spawn} = require('child_process'); const http = require('http'); const WebSocket = require('ws'); const fs = require('fs');
const out = process.argv[2]; fs.mkdirSync(out, {recursive: true});
const ch = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=9333', '--window-size=390,844', 'about:blank'], {stdio: 'ignore'});
const get = u => new Promise((res, rej) => http.get(u, r => {let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));}).on('error', rej));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let tabs; for (let i = 0; i < 40; i++) {try {tabs = await get('http://127.0.0.1:9333/json'); break;} catch (e) {await sleep(250);}}
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.on('open', r));
  let id = 0; const pend = {}; let n = 0; const t0 = Date.now(); const times = [];
  ws.on('message', m => { const d = JSON.parse(m);
    if (d.id && pend[d.id]) pend[d.id](d.result);
    if (d.method === 'Page.screencastFrame') { fs.writeFileSync(`${out}/f${String(n).padStart(4, '0')}.jpg`, Buffer.from(d.params.data, 'base64')); times.push(Date.now() - t0); n++; send('Page.screencastFrameAck', {sessionId: d.params.sessionId}); } });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({id: i, method, params})); });
  await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
  await send('Page.navigate', {url: 'file://' + process.cwd() + '/preview/out/index.html?r=home'}); await sleep(2500);
  await send('Page.startScreencast', {format: 'jpeg', quality: 80, everyNthFrame: 1, maxWidth: 780, maxHeight: 1688}); await sleep(300);
  const click = async label => {
    const r = await send('Runtime.evaluate', {returnByValue: true, expression: `(()=>{const e=[...document.querySelectorAll('[aria-label]')].filter(x=>x.getAttribute('aria-label')==${JSON.stringify(label)}).sort((a,b)=>(b.getAttribute('role')=='tab')-(a.getAttribute('role')=='tab'))[0];if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`});
    const p = r.result.value; if (!p) {console.error('missing', label); return;}
    await send('Input.dispatchMouseEvent', {type: 'mousePressed', x: p[0], y: p[1], button: 'left', clickCount: 1}); await sleep(90);
    await send('Input.dispatchMouseEvent', {type: 'mouseReleased', x: p[0], y: p[1], button: 'left', clickCount: 1});
  };
  const mark = {}; const step = async (name, f, wait) => {mark[name] = Date.now() - t0; await f(); await sleep(wait);};
  await step('start', async () => {}, 600);
  await step('tab Claims', () => click('Claims'), 900);
  await step('open claim', () => click('Claim Consultation'), 1000);
  await step('back', () => click('Back'), 900);
  await step('tab Rewards', () => click('Rewards'), 900);
  await step('tab Home', () => click('Home'), 1200);
  await send('Page.stopScreencast');
  fs.writeFileSync(out + '/times.json', JSON.stringify({times, mark})); ws.close(); ch.kill(); process.exit(0);
})();
