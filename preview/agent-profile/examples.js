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
}

activateTabs(document.querySelector('.switch'), 0);
activateTabs(document.querySelector('.rag-map'), 1, true);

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
