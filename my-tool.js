(function() {
    const existing = document.getElementById('flux-personal-panel');
    if (existing) { existing.remove(); return; }

    const panel = document.createElement('div');
    panel.id = 'flux-personal-panel';
    panel.style.cssText = `
        position: fixed;
        top: 60px;
        right: 15px;
        width: 275px;
        background: linear-gradient(145deg, #0f141a, #18202a);
        color: #ffffff;
        border: 1px solid #29b6f6;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.85);
        z-index: 999999;
        font-family: 'Segoe UI', Arial, sans-serif;
        overflow: hidden;
        touch-action: none;
    `;

    const header = document.createElement('div');
    header.style.cssText = `
        background: #0a0e12;
        padding: 10px 14px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #263238;
        cursor: move;
    `;
    header.innerHTML = `
        <div style="display:flex; align-items:center; gap:6px;">
            <span style="height:8px; width:8px; background:#29b6f6; border-radius:50%; display:inline-block;"></span>
            <span style="font-weight:bold; font-size:13px; color:#29b6f6;">PRO TRADE ASSISTANT</span>
        </div>
    `;

    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'cursor:pointer; font-size:15px; color:#90a4ae; padding:2px 6px;';
    closeBtn.onclick = () => { clearInterval(timerInterval); panel.remove(); };
    header.appendChild(closeBtn);

    const body = document.createElement('div');
    body.style.cssText = 'padding: 14px; font-size: 12px;';
    body.innerHTML = `
        <div style="display:flex; justify-content:space-between; background:#0a0e12; padding:8px 10px; border-radius:6px; margin-bottom:10px; border:1px solid #1e2832;">
            <span style="color:#90a4ae;">Candle Timer:</span>
            <span id="candle-timer" style="color:#ffca28; font-weight:bold; font-family:monospace; font-size:13px;">00:00</span>
        </div>

        <div style="margin-bottom:10px;">
            <label style="display:block; color:#b0bec5; margin-bottom:4px;">Market Direction (Trend):</label>
            <select id="trend-select" style="width:100%; padding:7px; background:#1e2732; color:#fff; border:1px solid #37474f; border-radius:6px; outline:none;">
                <option value="none">-- Select Trend --</option>
                <option value="up">Strong Uptrend (Higher Highs)</option>
                <option value="down">Strong Downtrend (Lower Lows)</option>
                <option value="side">Sideways / Ranging (Avoid)</option>
            </select>
        </div>

        <div style="background:#0a0e12; padding:8px 10px; border-radius:6px; border:1px solid #1e2832; margin-bottom:10px;">
            <div style="color:#90a4ae; margin-bottom:6px; font-weight:bold;">Confirmations:</div>
            <label style="display:flex; align-items:center; gap:6px; margin-bottom:5px; cursor:pointer;">
                <input type="checkbox" id="chk-sr"> Key Support / Resistance Level
            </label>
            <label style="display:flex; align-items:center; gap:6px; margin-bottom:5px; cursor:pointer;">
                <input type="checkbox" id="chk-candle"> Strong Rejection / Engulfing Candle
            </label>
            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                <input type="checkbox" id="chk-vol"> Clean Momentum (No Big Wicks)
            </label>
        </div>

        <div style="display:flex; gap:8px; margin-bottom:10px;">
            <div style="flex:1;">
                <label style="display:block; color:#b0bec5; margin-bottom:3px;">Balance ($):</label>
                <input id="bal-input" type="number" value="100" style="width:100%; box-sizing:border-box; padding:6px; background:#1e2732; color:#fff; border:1px solid #37474f; border-radius:6px; outline:none;">
            </div>
            <div style="flex:1;">
                <label style="display:block; color:#b0bec5; margin-bottom:3px;">Risk (%):</label>
                <input id="risk-pct" type="number" value="2" style="width:100%; box-sizing:border-box; padding:6px; background:#1e2732; color:#fff; border:1px solid #37474f; border-radius:6px; outline:none;">
            </div>
        </div>

        <button id="eval-btn" style="width:100%; padding:9px; background:#29b6f6; color:#000; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;">
            CHECK SETUP QUALITY
        </button>

        <div id="result-box" style="margin-top:10px; padding:9px; background:#0a0e12; border-radius:8px; border:1px solid #37474f; text-align:center; display:none;">
            <div id="setup-verdict" style="font-size:14px; font-weight:bold; margin-bottom:3px;"></div>
            <div id="setup-meta" style="font-size:11px; color:#b0bec5;"></div>
        </div>
    `;

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);

    const timerInterval = setInterval(() => {
        const now = new Date();
        const secLeft = 60 - now.getSeconds();
        const formatted = secLeft < 10 ? '00:0' + secLeft : '00:' + secLeft;
        const timerEl = document.getElementById('candle-timer');
        if (timerEl) {
            timerEl.innerText = formatted;
            timerEl.style.color = secLeft <= 10 ? '#ff5252' : '#ffca28';
        }
    }, 1000);

    document.getElementById('eval-btn').onclick = function() {
        const trend = document.getElementById('trend-select').value;
        const sr = document.getElementById('chk-sr').checked;
        const candle = document.getElementById('chk-candle').checked;
        const vol = document.getElementById('chk-vol').checked;
        const bal = parseFloat(document.getElementById('bal-input').value) || 100;
        const riskPct = parseFloat(document.getElementById('risk-pct').value) || 2;

        const resBox = document.getElementById('result-box');
        const verdictEl = document.getElementById('setup-verdict');
        const metaEl = document.getElementById('setup-meta');

        resBox.style.display = 'block';
        const tradeAmount = ((bal * riskPct) / 100).toFixed(2);
        const score = (sr ? 1 : 0) + (candle ? 1 : 0) + (vol ? 1 : 0);

        if (trend === 'none' || trend === 'side') {
            verdictEl.innerText = '⛔ NO TRADE ZONE';
            verdictEl.style.color = '#ff5252';
            resBox.style.borderColor = '#ff5252';
            metaEl.innerText = 'Wait for a clear market trend first.';
            return;
        }

        if (score === 3) {
            verdictEl.innerHTML = trend === 'up' ? '✅ HIGH-PROBABILITY BUY' : '✅ HIGH-PROBABILITY SELL';
            verdictEl.style.color = '#00e676';
            resBox.style.borderColor = '#00e676';
            metaEl.innerHTML = `3/3 Rules Met • Safe Trade Size: <b style="color:#fff;">$${tradeAmount}</b>`;
        } else if (score === 2) {
            verdictEl.innerText = '⚠️ MODERATE SETUP (2/3)';
            verdictEl.style.color = '#ffca28';
            resBox.style.borderColor = '#ffca28';
            metaEl.innerHTML = `Missing 1 confirmation • Max Size: <b style="color:#fff;">$${tradeAmount}</b>`;
        } else {
            verdictEl.innerText = '❌ WEAK SETUP - SKIP';
            verdictEl.style.color = '#ff5252';
            resBox.style.borderColor = '#ff5252';
            metaEl.innerText = 'Not enough technical confirmations.';
        }
    };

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
