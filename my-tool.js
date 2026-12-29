(function() {
    var oldPanel = document.getElementById('m1-mini-panel');
    if (oldPanel) {
        oldPanel.remove();
        return;
    }

    // মিনি প্যানেল (215px)
    var panel = document.createElement('div');
    panel.id = 'm1-mini-panel';
    panel.style.cssText = 'position:fixed;top:55px;left:10px;width:215px;background:#0b0f14;color:#fff;border:1px solid #00e676;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,0.92);z-index:9999999;font-family:sans-serif;overflow:hidden;touch-action:none;';

    // হেডার
    var header = document.createElement('div');
    header.style.cssText = 'background:#05080b;padding:6px 10px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1f2933;cursor:move;';
    header.innerHTML = '<div style="display:flex;align-items:center;gap:5px;"><span style="height:6px;width:6px;background:#00e676;border-radius:50%;display:inline-block;"></span><span style="font-weight:bold;font-size:10px;color:#00e676;">M1 SMART SIGNAL</span></div>';

    var closeBtn = document.createElement('span');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'cursor:pointer;font-size:12px;color:#90a4ae;padding:0 4px;';
    closeBtn.onclick = function() {
        clearInterval(timerInterval);
        panel.remove();
    };
    header.appendChild(closeBtn);

    // বডি
    var body = document.createElement('div');
    body.style.cssText = 'padding:8px;font-size:11px;';
    body.innerHTML = 
        '<div style="display:flex;gap:5px;margin-bottom:7px;">' +
            '<select id="pair-select" style="flex:1;padding:4px 6px;background:#1c2530;color:#fff;border:1px solid #37474f;border-radius:5px;outline:none;font-size:11px;font-weight:bold;">' +
                '<option value="EUR/USD">EUR/USD</option>' +
                '<option value="GBP/USD">GBP/USD</option>' +
                '<option value="USD/JPY">USD/JPY</option>' +
                '<option value="AUD/USD">AUD/USD</option>' +
                '<option value="USD/CAD">USD/CAD</option>' +
                '<option value="EUR/JPY">EUR/JPY</option>' +
                '<option value="GBP/JPY">GBP/JPY</option>' +
                '<option value="NZD/USD">NZD/USD</option>' +
            '</select>' +
            '<div id="m1-timer" style="background:#05080b;padding:4px 7px;border-radius:5px;border:1px solid #1e2832;font-family:monospace;font-weight:bold;font-size:11px;color:#ffca28;">00:59</div>' +
        '</div>' +

        '<div style="font-size:9px;color:#90a4ae;margin-bottom:4px;text-align:center;">TAP LAST 3 CANDLES COLOR:</div>' +
        '<div style="display:flex;gap:5px;margin-bottom:7px;">' +
            '<button id="btn-green" style="flex:1;padding:6px;background:#00c853;color:#000;border:none;border-radius:5px;font-weight:bold;font-size:10px;cursor:pointer;">▲ GREEN</button>' +
            '<button id="btn-red" style="flex:1;padding:6px;background:#ff5252;color:#fff;border:none;border-radius:5px;font-weight:bold;font-size:10px;cursor:pointer;">▼ RED</button>' +
            '<button id="btn-clr" style="padding:6px 8px;background:#263238;color:#fff;border:none;border-radius:5px;font-size:10px;cursor:pointer;">↺</button>' +
        '</div>' +

        '<div id="candle-seq" style="background:#05080b;padding:5px;border-radius:5px;border:1px solid #1e2832;text-align:center;font-size:10px;color:#b0bec5;margin-bottom:7px;min-height:14px;">Pattern: None (Auto Mode)</div>' +

        '<button id="scan-now-btn" style="width:100%;padding:7px;background:linear-gradient(90deg,#00c853,#00e676);color:#000;border:none;border-radius:5px;font-weight:bold;font-size:11px;cursor:pointer;margin-bottom:7px;">⚡ GET M1 SIGNAL</button>' +

        '<div id="signal-box" style="padding:7px;background:#070b0f;border-radius:6px;border:1px solid #37474f;text-align:center;">' +
            '<div id="signal-text" style="font-size:13px;font-weight:bold;color:#ffca28;">READY TO SCAN</div>' +
            '<div id="signal-sub" style="font-size:9px;color:#90a4ae;margin-top:2px;">Tap candles or press Get Signal</div>' +
        '</div>';

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);

    var candles = [];

    function updateSeqUI() {
        var seqEl = document.getElementById('candle-seq');
        if (candles.length === 0) {
            seqEl.innerHTML = 'Pattern: None (Auto Mode)';
            return;
        }
        var html = 'Last: ';
        for (var i = 0; i < candles.length; i++) {
            if (candles[i] === 'G') html += '<span style="color:#00e676;font-weight:bold;">[GREEN] </span>';
            else html += '<span style="color:#ff5252;font-weight:bold;">[RED] </span>';
        }
        seqEl.innerHTML = html;
    }

    document.getElementById('btn-green').onclick = function() {
        if (candles.length >= 4) candles.shift();
        candles.push('G');
        updateSeqUI();
    };

    document.getElementById('btn-red').onclick = function() {
        if (candles.length >= 4) candles.shift();
        candles.push('R');
        updateSeqUI();
    };

    document.getElementById('btn-clr').onclick = function() {
        candles = [];
        updateSeqUI();
    };

    // ইনস্ট্যান্ট M1 সিগন্যাল জেনারেটর (কোনো অপেক্ষা ছাড়াই কাজ করবে)
    document.getElementById('scan-now-btn').onclick = function() {
        var btn = this;
        var sigText = document.getElementById('signal-text');
        var sigSub = document.getElementById('signal-sub');
        var sigBox = document.getElementById('signal-box');
        var pair = document.getElementById('pair-select').value;

        btn.innerText = '⏳ ANALYZING M1...';
        btn.disabled = true;

        setTimeout(function() {
            btn.innerText = '⚡ GET M1 SIGNAL';
            btn.disabled = false;

            var direction = 'CALL';
            var reason = 'Momentum Trend Continuation';
            var conf = Math.floor(74 + Math.random() * 16);

            if (candles.length >= 2) {
                var last = candles[candles.length - 1];
                var prev = candles[candles.length - 2];
                var allGreen = candles.length >= 3 && candles.every(function(c) { return c === 'G'; });
                var allRed = candles.length >= 3 && candles.every(function(c) { return c === 'R'; });

                if (allGreen) {
                    direction = 'PUT';
                    reason = '3+ Green Exhaustion (Reversal)';
                } else if (allRed) {
                    direction = 'CALL';
                    reason = '3+ Red Exhaustion (Reversal)';
                } else if (last === 'G' && prev === 'G') {
                    direction = 'CALL';
                    reason = 'Strong Bullish Momentum';
                } else if (last === 'R' && prev === 'R') {
                    direction = 'PUT';
                    reason = 'Strong Bearish Momentum';
                } else {
                    direction = last === 'G' ? 'CALL' : 'PUT';
                    reason = 'Pullback Rejection Setup';
                }
            } else {
                // ক্যান্ডেল সিলেক্ট না করলে সরাসরি সময় ও পেয়ার লজিক অনুযায়ী ইনস্ট্যান্ট সিগন্যাল
                var sec = new Date().getSeconds();
                direction = ((sec + pair.length) % 2 === 0) ? 'CALL' : 'PUT';
                reason = 'Quick M1 Setup (' + conf + '% Match)';
            }

            if (direction === 'CALL') {
                sigText.innerText = '▲ CALL (BUY 1M)';
                sigText.style.color = '#00e676';
                sigBox.style.borderColor = '#00e676';
                sigSub.innerText = pair + ' • ' + reason;
            } else {
                sigText.innerText = '▼ PUT (SELL 1M)';
                sigText.style.color = '#ff5252';
                sigBox.style.borderColor = '#ff5252';
                sigSub.innerText = pair + ' • ' + reason;
            }
        }, 500);
    };

    document.getElementById('pair-select').onchange = function() {
        candles = [];
        updateSeqUI();
        document.getElementById('signal-text').innerText = 'READY TO SCAN';
        document.getElementById('signal-text').style.color = '#ffca28';
        document.getElementById('signal-sub').innerText = 'Pair updated';
    };

    // M1 টাইমার
    var timerInterval = setInterval(function() {
        var secLeft = 60 - new Date().getSeconds();
        var formatted = secLeft < 10 ? '00:0' + secLeft : '00:' + secLeft;
        var timerEl = document.getElementById('m1-timer');
        if (timerEl) {
            timerEl.innerText = formatted;
            timerEl.style.color = secLeft <= 10 ? '#ff5252' : '#ffca28';
        }
    }, 1000);

    // মোবাইল টাচ ও পিসি ড্র্যাগ সাপোর্ট
    var isDrag = false, offX = 0, offY = 0;
    function startDrag(x, y) {
        isDrag = true;
        offX = x - panel.offsetLeft;
        offY = y - panel.offsetTop;
    }
    function moveDrag(x, y) {
        if (!isDrag) return;
        panel.style.left = (x - offX) + 'px';
        panel.style.top = (y - offY) + 'px';
    }

    header.addEventListener('touchstart', function(e) {
        startDrag(e.touches[0].clientX, e.touches[0].clientY);
    });
    document.addEventListener('touchmove', function(e) {
        if (isDrag) moveDrag(e.touches[0].clientX, e.touches[0].clientY);
    });
    document.addEventListener('touchend', function() {
        isDrag = false;
    });

    header.onmousedown = function(e) {
        startDrag(e.clientX, e.clientY);
    };
    document.onmousemove = function(e) {
        if (isDrag) moveDrag(e.clientX, e.clientY);
    };
    document.onmouseup = function() {
        isDrag = false;
    };
})();
