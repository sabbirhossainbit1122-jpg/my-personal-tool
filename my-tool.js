(function() {
    const existing = document.getElementById('m1-mini-panel');
    if (existing) { existing.remove(); return; }

    const panel = document.createElement('div');
    panel.id = 'm1-mini-panel';
    panel.style.cssText = `
        position: fixed;
        top: 55px;
        right: 10px;
        width: 215px;
        background: rgba(11, 15, 20, 0.96);
        color: #ffffff;
        border: 1px solid #29b6f6;
        border-radius: 10px;
        box-shadow: 0 6px 20px rgba(0,0,0,0.9);
        z-index: 9999999;
        font-family: 'Segoe UI', Arial, sans-serif;
        overflow: hidden;
        touch-action: none;
    `;

    const header = document.createElement('div');
    header.style.cssText = `
        background: #05080b;
        padding: 6px 10px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #1f2933;
        cursor: move;
    `;
    header.innerHTML = `
        <div style="display:flex; align-items:center; gap:5px;">
            <span style="height:6px; width:6px; background:#29b6f6; border-radius:50%; display:inline-block;"></span>
            <span style="font-weight:bold; font-size:10px; color:#29b6f6;">M1 TRADE HELPER</span>
        </div>
    `;

    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'cursor:pointer; font-size:12px; color:#90a4ae; padding:0 4px;';
    closeBtn.onclick = () => { clearInterval(timerInterval); panel.remove(); };
    header.appendChild(closeBtn);

    const body = document.createElement('div');
    body.style.cssText = 'padding: 8px; font-size: 11px;';
    body.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; background:#05080b; padding:5px 8px; border-radius:5px; margin-bottom:7px; border:1px solid #1e2832;">
            <span style="color:#90a4ae; font-size:10px;">M1 Candle:</span>
            <span id="m1-timer" style="font-family:monospace; font-weight:bold; font-size:12px; color:#ffca28;">00:59</span>
        </div>

        <div style="display:flex; gap:5px; margin-bottom:7px;">
            <input id="bal-in" type="number" value="100" placeholder="Bal ($)" style="width:55%; padding:4px 6px; background:#1c2530; color:#fff; border:1px solid #37474f; border-radius:5px; font-size:11px; outline:none;">
            <input id="risk-in" type="number" value="2" placeholder="Risk%" style="width:45%; padding:4px 6px; background:#1c2530; color:#fff; border:1px solid #37474f; border-radius:5px; font-size:11px; outline:none;">
        </div>

        <div style="background:#05080b; padding:6px; border-radius:6px; border:1px solid #1e2832; margin-bottom:7px; font-size:10px;">
            <label style="display:flex; align-items:center; gap:5px; margin-bottom:4px; cursor:pointer;">
                <input type="checkbox" id="c-trend"> Clear Trend / S&R Level
            </label>
            <label style="display:flex; align-items:center; gap:5px; cursor:pointer;">
                <input type="checkbox" id="c-wick"> Candle Rejection Confirmed
            </label>
        </div>

        <button id="calc-btn" style="width:100%; padding:6px; background:#29b6f6; color:#000; border:none; border-radius:5px; font-weight:bold; font-size:11px; cursor:pointer; margin-bottom:7px;">
            CHECK SETUP & SIZE
        </button>

        <div id="res-box" style="padding:6px; background:#070b0f; border-radius:6px; border:1px solid #37474f; text-align:center;">
            <div id="res-text" style="font-size:11px; font-weight:bold; color:#ffca28;">SELECT RULES ABOVE</div>
        </div>
    `;

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);

    document.getElementById('calc-btn').onclick = function() {
        const bal = parseFloat(document.getElementById('bal-in').value) || 100;
        const rsk = parseFloat(document.getElementById('risk-in').value) || 2;
        const tOk = document.getElementById('c-trend').checked;
        const wOk = document.getElementById('c-wick').checked;
        const resText = document.getElementById('res-text');
        const resBox = document.getElementById('res-box');

        const amt = ((bal * rsk) / 100).toFixed(2);

        if (tOk && wOk) {
            resText.innerText = `✅ VALID • TRADE: $${amt}`;
            resText.style.color = '#00e676';
            resBox.style.borderColor = '#00e676';
        } else {
            resText.innerText = `⛔ SKIP (NO CONFIRMATION)`;
            resText.style.color = '#ff5252';
            resBox.style.borderColor = '#ff5252';
        }
    };

    const timerInterval = setInterval(() => {
        const secLeft = 60 - new Date().getSeconds();
        const formatted = secLeft < 10 ? '00:0' + secLeft : '00:' + secLeft;
        const timerEl = document.getElementById('m1-timer');
        if (timerEl) {
            timerEl.innerText = formatted;
            timerEl.style.color = secLeft <= 10 ? '#ff5252' : '#ffca28';
        }
    }, 1000);

    let isDrag = false, offX = 0, offY = 0;
    const startDrag = (x, y) => { isDrag = true; offX = x - panel.offsetLeft; offY = y - panel.offsetTop; };
    const moveDrag = (x, y) => { if (!isDrag) return; panel.style.left = (x - offX) + 'px'; panel.style.top = (y - offY) + 'px'; panel.style.right = 'auto'; };

    header.addEventListener('touchstart', e => startDrag(e.touches[0].clientX, e.touches[0].clientY));
    document.addEventListener('touchmove', e => { if (isDrag) moveDrag(e.touches[0].clientX, e.touches[0].clientY); });
    document.addEventListener('touchend', () => isDrag = false);

    header.onmousedown = e => startDrag(e.clientX, e.clientY);
    document.onmousemove = e => { if (isDrag) moveDrag(e.clientX, e.clientY); };
    document.onmouseup = () => isDrag = false;
})();
