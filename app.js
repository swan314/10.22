(() => {
  const $ = (sel) => document.querySelector(sel);
  const state = {
    max: 20,
    secret: '',
    category: '',
    notes: '',
    showSecret: false,
    questions: [], // {n, text, ans: 'yes'|'no'|'idk', ts}
    won: false
  };
  const KEY = 'twentyq:v1';

  function save(){
    localStorage.setItem(KEY, JSON.stringify(state));
    $('#persistInfo').textContent = '🔒 현재: 자동 저장 활성화';
  }
  function load(){
    try{
      const raw = localStorage.getItem(KEY);
      if(!raw) return;
      const s = JSON.parse(raw);
      Object.assign(state, s);
    }catch(e){ console.warn('load fail', e); }
  }

  function renderSetup(){
    $('#secret').value = state.secret;
    $('#category').value = state.category;
    $('#notes').value = state.notes;
    $('#visibility').value = state.showSecret ? 'text' : 'password';
    $('#secret').setAttribute('type', state.showSecret ? 'text' : 'password');
  }

  function renderPlay(){
    $('#catTag').textContent = '분류: ' + (state.category || '-');
    $('#remaining').textContent = Math.max(0, state.max - state.questions.length);
    $('#won').textContent = state.won ? '성공!' : '아직';
    $('#notesView').textContent = state.notes || '-';
    const list = $('#list');
    list.innerHTML = '';
    state.questions.forEach(q => {
      const el = document.createElement('div'); el.className='qitem';
      const badge = document.createElement('span'); badge.className='badge'; badge.textContent = '#' + q.n;
      const body = document.createElement('div'); body.textContent = q.text;
      const ans = document.createElement('span'); ans.className='answer ' + q.ans; ans.textContent = q.ans === 'yes' ? '예' : (q.ans==='no'?'아니오':'모름');
      el.append(badge, body, ans); list.append(el);
    });
  }

  function toSetup(){
    $('#play').classList.add('hidden');
    $('#setup').classList.remove('hidden');
    renderSetup();
  }
  function toPlay(){
    $('#setup').classList.add('hidden');
    $('#play').classList.remove('hidden');
    renderPlay();
    $('#qInput').focus();
  }

  function reset(confirmNeeded=true){
    if(confirmNeeded && !confirm('모든 진행 기록을 초기화할까요?')) return;
    state.secret=''; state.category=''; state.notes=''; state.showSecret=false; state.questions=[]; state.won=false;
    save();
    toSetup();
  }

  function exportLog(){
    const lines = [];
    lines.push('=== 스무고개 로그 ===');
    const now = new Date();
    lines.push('날짜: ' + now.toLocaleString());
    lines.push('분류: ' + (state.category||'-'));
    lines.push('정답: ' + (state.secret||'(미설정)'));
    if(state.notes) lines.push('힌트/규칙: ' + state.notes);
    lines.push('---------------------');
    state.questions.forEach(q => lines.push(`#${q.n} [${q.ans.toUpperCase()}] ${q.text}`));
    lines.push('---------------------');
    lines.push('결과: ' + (state.won? '성공' : '미성공') + ` (사용한 질문 ${state.questions.length}/${state.max})`);
    const blob = new Blob([lines.join('\n')], {type:'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = '20Q-log.txt'; a.click();
    URL.revokeObjectURL(url);
  }

  function start(){
    const sec = $('#secret').value.trim();
    if(!sec){ alert('정답을 입력하세요. (개별 연습이라면 "보이기"로 전환 가능)'); return; }
    state.secret = sec;
    state.category = $('#category').value.trim();
    state.notes = $('#notes').value.trim();
    state.questions = state.questions || [];
    state.won = false;
    save();
    toPlay();
  }

  function addQA(ans){
    const input = $('#qInput');
    const text = input.value.trim();
    if(!text){ input.focus(); return; }
    if(state.questions.length >= state.max){ alert('질문 한도를 초과했습니다. 정답을 추측해보세요!'); return; }
    state.questions.push({n: state.questions.length+1, text, ans, ts: Date.now()});
    input.value='';
    save();
    renderPlay();
    if(state.questions.length >= state.max){
      $('#qInput').setAttribute('disabled', 'disabled');
    }
  }

  function guess(){
    const g = $('#guessInput').value.trim();
    if(!g){ $('#guessInput').focus(); return; }
    const norm = s => s.toLowerCase().replace(/\s+/g,'').normalize('NFC');
    const ok = norm(g) === norm(state.secret);
    state.won = ok;
    $('#guessMsg').textContent = ok ? '정답! 잘했어요 👏' : '아쉽지만 정답이 아닙니다.';
    if(ok){ $('#won').textContent = '성공!'; }
    save();
  }

  // wiring
  $('#startBtn').addEventListener('click', start);
  $('#demoBtn').addEventListener('click', () => {
    $('#secret').value = '사과';
    $('#category').value = '과일/식품';
    $('#notes').value = '먹을 수 있음, 자연물, 씨 있음';
    $('#visibility').value = 'password';
    $('#secret').setAttribute('type','password');
  });
  $('#resetBtn').addEventListener('click', () => reset(true));
  $('#exportBtn').addEventListener('click', exportLog);
  $('#revealBtn').addEventListener('click', () => {
    alert('정답: ' + (state.secret || '(미설정)'))
  });
  $('#backBtn').addEventListener('click', () => toSetup());
  $('#guessBtn').addEventListener('click', guess);
  $('#qInput').addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ addQA('idk'); }});
  document.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => addQA(b.dataset.a)));
  $('#visibility').addEventListener('change', (e)=>{
    state.showSecret = e.target.value === 'text';
    $('#secret').setAttribute('type', state.showSecret ? 'text' : 'password');
  });

  // init
  load();
  renderSetup();
  if(state.secret){ toPlay(); }
})();
