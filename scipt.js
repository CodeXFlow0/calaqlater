/* ========== CalaQelater Logic ========== */
(function(){
  const current = document.getElementById('current');
  const history = document.getElementById('history');
  const copyBtn = document.getElementById('copyExpr');
  const keys = document.querySelectorAll('button.key');

  let buffer = '0';
  let last = '';

  function render(){
    current.textContent = buffer || '0';
    history.textContent = last;
  }

  function sanitize(expr){
    // Allow only digits, + - * / ( ) . and spaces
    // Convert × ÷ to * /
    expr = expr.replace(/×/g, '*').replace(/÷/g, '/');
    // Remove any invalid chars
    expr = expr.replace(/[^0-9+\-*/().\s]/g, '');
    return expr;
  }

  function compute(){
    const expr = sanitize(buffer);
    if(!expr) return;
    try{
      // Prevent leading operators causing errors (except minus for negative)
      const safe = expr.replace(/^\+/, '');
      // Evaluate safely within Function scope (no access to global scope)
      // eslint-disable-next-line no-new-func
      const result = Function(`"use strict"; return (${safe})`)();
      if (typeof result === 'number' && isFinite(result)){
        last = buffer + ' =';
        buffer = String(+parseFloat(result.toPrecision(12))); // trim floating errors
      }
    }catch(e){
      last = 'Error';
    }
    render();
  }

  function inputKey(k){
    if (k === 'AC'){
      buffer = '0'; last = ''; return render();
    }
    if (k === 'C'){
      // Backspace
      if (buffer.length <= 1){ buffer = '0'; }
      else { buffer = buffer.slice(0, -1); }
      return render();
    }
    if (k === '±'){
      // Toggle sign of current number (last token)
      const m = buffer.match(/(-?\d*\.?\d+)(?!.*\d)/);
      if (m){
        const start = m.index;
        const num = m[0].startsWith('-') ? m[0].slice(1) : '-' + m[0];
        buffer = buffer.slice(0, start) + num;
      }else{
        buffer = buffer.startsWith('-') ? buffer.slice(1) : '-' + buffer;
      }
      return render();
    }
    if (k === '='){
      return compute();
    }

    // Append
    if (buffer === '0' && /[0-9.]/.test(k)) buffer = '';
    buffer += k;
    render();
  }

  keys.forEach(btn => {
    btn.addEventListener('click', () => inputKey(btn.dataset.key));
  });

  // Keyboard support
  const allowed = new Set(['0','1','2','3','4','5','6','7','8','9','+','-','*','/','(',')','.']);
  window.addEventListener('keydown', (e)=>{
    if (e.key === 'Enter' || e.key === '='){ e.preventDefault(); compute(); return; }
    if (e.key === 'Backspace'){ e.preventDefault(); inputKey('C'); return; }
    if (e.key === 'Escape'){ e.preventDefault(); inputKey('AC'); return; }
    if (allowed.has(e.key)){
      e.preventDefault();
      inputKey(e.key);
    }
  });

  copyBtn.addEventListener('click', (e)=>{
    e.preventDefault();
    try{
      navigator.clipboard.writeText(current.textContent || '');
      copyBtn.textContent = 'Copied!';
      setTimeout(()=>copyBtn.textContent='Copy result', 900);
    }catch{}
  });

  render();
})();
