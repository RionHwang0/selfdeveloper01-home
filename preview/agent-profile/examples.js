function activateTabs(tablist, initialTab, linkPanels = false) {
  const tabs = [...tablist.querySelectorAll('[aria-controls]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

  function select(index, updateAddress = false) {
    for (const [i, tab] of tabs.entries()) {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    }
    if (linkPanels && updateAddress) {
      history.replaceState(history.state, '', tabs[index].hash);
    }
  }

  tablist.setAttribute('role', 'tablist');
  for (const [i, tab] of tabs.entries()) {
    tab.setAttribute('role', 'tab');
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].removeAttribute('aria-label');
    panels[i].tabIndex = 0;

    tab.addEventListener('click', (event) => {
      if (linkPanels && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
      event.preventDefault();
      select(i, true);
    });
    tab.addEventListener('keydown', (event) => {
      if (linkPanels && event.key === ' ') {
        event.preventDefault();
        tab.click();
        return;
      }
      const destinations = {
        ArrowLeft: (i - 1 + tabs.length) % tabs.length,
        ArrowRight: (i + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      const destination = destinations[event.key];
      select(destination, true);
      tabs[destination].focus();
    });
  }

  function selectFromAddress() {
    const index = tabs.findIndex((tab) => tab.hash === location.hash);
    if (index !== -1) select(index);
  }
  select(initialTab);
  if (linkPanels) {
    selectFromAddress();
    window.addEventListener('hashchange', selectFromAddress);
  }
  tablist.hidden = false;
  return (tab) => select(tabs.indexOf(tab), linkPanels);
}

activateTabs(document.querySelector('.switch'), 0);
const showStage = activateTabs(document.querySelector('.rag-map'), 1, true);

const playback = document.getElementById('portrait-playback');
const portrait = document.querySelector('.portrait');
const stillSource = portrait.parentElement.querySelector('source');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const animatedUrl = portrait.getAttribute('src');
const stillUrl = stillSource.getAttribute('srcset');

function setPortraitPlaying(playing) {
  portrait.src = playing ? animatedUrl : stillUrl;
  const action = playing ? '손 인사 멈추기' : '손 인사 재생';
  playback.dataset.playing = String(playing);
  playback.setAttribute('aria-label', action);
  playback.title = action;
}

setPortraitPlaying(!motionPreference.matches);
stillSource.remove();
playback.hidden = false;
playback.addEventListener('click', () => setPortraitPlaying(playback.dataset.playing !== 'true'));
motionPreference.addEventListener('change', () => setPortraitPlaying(!motionPreference.matches));

function startQuestionDemo(showStage, motionPreference) {
  const explorer = document.querySelector('.rag-explorer');
  const map = explorer.querySelector('.rag-map');
  const trace = explorer.querySelector('.rag-trace');
  const control = trace.querySelector('button');
  const caption = trace.querySelector('.trace-caption');
  const message = trace.querySelector('.trace-text');
  const label = control.querySelector('span');
  const original = message.textContent;
  const steps = [
    ['flow-route', '질문 분류', '“권한도 생기나요?”라는 단서를 따라 업무 권한 관리 지침을 찾습니다.'],
    ['flow-document', '문서 검색', '찾은 문단을 원문으로 넓히자 겸무자의 별도 승인 조항이 보입니다.'],
    ['flow-answer', '답변 생성', '다른 팀 권한은 별도로 신청하세요. 해당 팀 책임자의 승인이 필요합니다.'],
  ];
  let step = -1;
  let state = 'idle';
  let timer;

  function render(nextState) {
    clearTimeout(timer);
    state = nextState;
    trace.dataset.state = state;
    if (step < 0) {
      delete map.dataset.trace;
      caption.textContent = '가상 질문';
      message.textContent = original;
    } else {
      const [id, name, text] = steps[step];
      map.dataset.trace = id;
      caption.textContent = '가상 질문 · ' + (step + 1) + '/' + steps.length + ' ' + name;
      message.textContent = text;
    }
    const labels = {
      idle: motionPreference.matches ? '단계별 보기' : '흐름 재생',
      playing: '일시정지',
      paused: motionPreference.matches ? '다음 단계' : '이어서 재생',
      done: '다시 재생',
    };
    label.textContent = labels[state];
    if (state === 'playing') timer = setTimeout(advance, 4800);
  }

  function advance() {
    step += 1;
    showStage(document.getElementById(steps[step][0]));
    if (step === steps.length - 1) render('done');
    else render(motionPreference.matches ? 'paused' : 'playing');
  }

  function reset() {
    if (state === 'idle') return;
    step = -1;
    render('idle');
  }

  function pause() {
    if (state === 'playing') render('paused');
  }

  control.addEventListener('click', () => {
    if (state === 'playing') return pause();
    if (state === 'paused' && !motionPreference.matches) return render('playing');
    if (state === 'done') step = -1;
    advance();
  });
  map.addEventListener('click', reset);
  map.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) reset();
  });
  explorer.addEventListener('focusin', (event) => {
    if (!control.contains(event.target)) pause();
  });
  explorer.querySelectorAll('.rag-research').forEach((research) => {
    research.addEventListener('toggle', () => { if (research.open) pause(); });
  });
  window.addEventListener('hashchange', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  motionPreference.addEventListener('change', () => render(state === 'playing' ? 'paused' : state));
  render('idle');
  trace.hidden = false;
}

startQuestionDemo(showStage, motionPreference);
