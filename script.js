const exprEl = document.getElementById('expr');
const resultEl = document.getElementById('result');

const calc = (() => {
    let cur = '0', prev = '', op = null, freshResult = false;

    function fmt(n) {
        const s = String(n);
        if (s.length > 12) {
            const num = parseFloat(n);
            if (!isFinite(num)) return 'Error';
            return parseFloat(num.toPrecision(10)).toString();
        }
        return s;
    }

    function render() {
        resultEl.textContent = cur;
        resultEl.className = 'calc-result' + (cur.length > 9 ? ' small' : '');

        if (op && prev !== '') {
            const sym = { '/': '÷', '*': '×', '-': '−', '+': '+' };
            exprEl.textContent = prev + ' ' + (sym[op] || op);
        } else {
            exprEl.textContent = '';
        }
    }

    return {
        digit(d) {
            if (freshResult) { cur = d; freshResult = false; }
            else if (cur === '0') cur = d;
            else if (cur.length < 12) cur += d;
            render();
        },

        dot() {
            if (freshResult) { cur = '0.'; freshResult = false; }
            else if (!cur.includes('.')) cur += '.';
            render();
        },

        op(o) {
            freshResult = false;
            if (op && prev !== '') {
                try { cur = fmt(eval(prev + op + cur)); } catch (e) { cur = 'Error'; }
            }
            prev = cur;
            op = o;
            freshResult = true;
            render();
        },

        equals() {
            if (!op || prev === '') return;
            const expr = prev + op + cur;
            try {
                let r = eval(expr);
                if (!isFinite(r)) { cur = 'Error'; }
                else { cur = fmt(parseFloat(r.toPrecision(12))); }
            } catch (e) { cur = 'Error'; }

            exprEl.textContent = expr
                .replace('*', '×')
                .replace('/', '÷')
                .replace('-', '−');

            op = null;
            prev = '';
            freshResult = true;
            render();
        },

        clear() {
            cur = '0'; prev = ''; op = null; freshResult = false;
            render();
        },

        toggleSign() {
            if (cur === '0' || cur === 'Error') return;
            cur = cur.startsWith('-') ? cur.slice(1) : '-' + cur;
            render();
        },

        percent() {
            if (cur === 'Error') return;
            cur = fmt(parseFloat(cur) / 100);
            render();
        }
    };
})();

document.addEventListener('keydown', e => {
    if ('0123456789'.includes(e.key)) calc.digit(e.key);
    else if (e.key === '.') calc.dot();
    else if (['+', '-', '*', '/'].includes(e.key)) calc.op(e.key);
    else if (e.key === 'Enter' || e.key === '=') calc.equals();
    else if (e.key === 'Escape') calc.clear();
    else if (e.key === '%') calc.percent();
});