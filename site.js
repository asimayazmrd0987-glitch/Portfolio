'use strict';

// Everything critical is already in the HTML. Enhance navigation and project details
// only when a browser has the necessary controls.
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const root = document.documentElement;
  const nav = $('#navigation');
  const toggle = $('#toggle');
  const navLinks = all('#navigation a');
  const sections = navLinks.map(a => $(a.hash));
  const supportsDialog = typeof HTMLDialogElement !== 'undefined' && 'showModal' in HTMLDialogElement.prototype;
  const email = $('#email').textContent;
  const media = matchMedia('(max-width: 760px)');
  root.classList.add('enhanced');

  function showMenu(open) {
    nav.classList.toggle('visible', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    toggle.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
  }
  function fitNavigation() {
    toggle.hidden = !media.matches;
    showMenu(false);
  }
  fitNavigation();
  media.addEventListener('change', fitNavigation);
  toggle.addEventListener('click', () => {
    const opening = !nav.classList.contains('visible');
    showMenu(opening);
    if (opening) navLinks[0].focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target) && nav.classList.contains('visible')) showMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.top') && nav.classList.contains('visible')) showMenu(false);
  });

  let scrollPending = false;
  function highlight() {
    scrollPending = false;
    let active = 0;
    const line = Math.min(innerHeight * .33, 235);
    sections.forEach((section,i) => {
      if (section.getBoundingClientRect().top <= line) active = i;
    });
    if (innerHeight + scrollY >= root.scrollHeight - 3) active = sections.length - 1;
    navLinks.forEach((a,i) => {
      if (i === active) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  function markScroll() {
    if (!scrollPending) requestAnimationFrame(highlight);
    scrollPending = true;
  }
  addEventListener('scroll', markScroll, {passive:true});
  addEventListener('resize', markScroll);
  addEventListener('load', highlight);

  const projectCards = all('.project');
  const more = $('#more');
  const moreButton = $('#all');
  function toggleProjects(expanded) {
    more.hidden = !expanded;
    moreButton.setAttribute('aria-expanded',String(expanded));
    moreButton.querySelector('use').setAttribute('href',expanded?'#minus':'#grid');
    moreButton.querySelector('span').textContent = expanded
      ? 'Show less' : innerWidth < 591 ? 'View all ('+projectCards.length+')' : 'View all projects';
    $('#work-title').firstChild.textContent = expanded ? 'All projects' : 'Selected projects';
    markScroll();
  }
  moreButton.hidden = false;
  moreButton.addEventListener('click', () => toggleProjects(more.hidden));
  addEventListener('resize', () => toggleProjects(!more.hidden));
  toggleProjects(false);

  const projectView = $('#project-view');
  const shell = $('#shell');
  for (const dialog of [projectView, shell]) {
    dialog.querySelector('.close').addEventListener('click',() => dialog.close());
    dialog.addEventListener('click',e => {
      if (e.target !== dialog) return;
      const {top,left,right,bottom} = dialog.getBoundingClientRect();
      if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) dialog.close();
    });
  }

  function showProject(card) {
    if (!card) return;
    if (more.contains(card)) toggleProjects(true);
    if (!supportsDialog) {
      card.scrollIntoView();
      return;
    }
    const art = card.querySelector('.art').cloneNode(true);
    art.querySelector('img').loading = 'eager';
    const details = document.createElement('div');
    details.className = 'details';
    const name = document.createElement('h2');
    name.id = 'project-name';
    name.textContent = card.querySelector('h3').textContent;
    const body = card.querySelector('.project-body').cloneNode(true);
    body.hidden = false;
    details.append(card.querySelector('.kind').cloneNode(true),name,body);
    $('#project-contents').replaceChildren(art,details);
    projectView.setAttribute('aria-labelledby','project-name');
    projectView.showModal();
    projectView.scrollTop = 0;
  }
  if (supportsDialog) {
    projectCards.forEach(card => {
      const detail = card.querySelector('.detail');
      detail.hidden = false;
      card.querySelector('.project-body').hidden = true;
      detail.addEventListener('click', () => showProject(card));
    });
  }
  function projectRoute() {
    const target = projectCards.find(p => '#'+p.id === location.hash);
    if (projectView.open) projectView.close();
    if (target) showProject(target);
  }
  addEventListener('hashchange', projectRoute);
  projectRoute();

  const copy = $('#copy-email');
  const copied = $('#copied');
  let clearStatus;
  copy.hidden = false;
  copy.addEventListener('click',async () => {
    try {
      await navigator.clipboard.writeText(email);
      copied.textContent = 'Email copied';
      copy.querySelector('use').setAttribute('href','#check');
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('#email'));
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copied.textContent = 'Email selected. Use Copy to save it.';
    }
    clearTimeout(clearStatus);
    clearStatus = setTimeout(() => {
      copied.textContent = '';
      copy.querySelector('use').setAttribute('href','#copy');
    }, 3500);
  });

  const pkt = new Intl.DateTimeFormat('en-US',{
    timeZone:'Asia/Karachi', hour:'numeric',minute:'2-digit',hour12:true
  });
  function updateTime() {
    const now = new Date();
    $('#clock').textContent = pkt.format(now)+' PKT';
    $('#clock').dateTime = now.toISOString();
    $('#year').textContent = now.getFullYear();
  }
  updateTime();
  setInterval(updateTime, 15000);
  highlight();

  // This is a local portfolio navigator. Commands never execute code or contact a server.
  if (!supportsDialog) return;
  const line = $('#line');
  const output = $('#output');
  const log = $('.term-log');
  const history = [];
  let pos = 0;
  let draft = '';
  const projects = projectCards.map((card,i) => (i+1)+'  '+card.querySelector('h3').textContent).join('\n');
  const skills = all('.skills dd').map(item => item.textContent).join('\n');
  const contact = JSON.stringify({
    email, github:'asimayazmrd0987-glitch', linkedin:'asim-ayaz0', location:'Mardan, Pakistan'
  }, null, 2);
  const bio = 'Asim Ayaz · DevOps Engineer\nComputer science student at UET Mardan.\nI work with Linux, Docker and Jenkins.';
  const help = [
    'whoami            Read my bio',
    'skills            List my tools',
    'projects          List projects',
    'open 1            View a numbered project',
    'open about        Jump to a page section',
    'contact           Show my contact details',
    'ls, cat <file>    Browse profile files',
    'date, uname -a, echo <text>, clear, exit',
    'Use the up and down keys for command history.'
  ].join('\n');

  function print(text,command = false) {
    const row = document.createElement('div');
    if (command) {
      row.className = 'cmd';
      const prompt = document.createElement('b');
      prompt.textContent = 'asim@portfolio:~$ ';
      row.append(prompt);
    }
    row.append(document.createTextNode(text));
    output.append(row);
    while (output.childElementCount > 120) output.firstElementChild.remove();
  }
  function go(section) {
    const target = sections.find(s => s.id === section);
    if (!target) return 'Try open home, projects, about, skills, contact or a project number.';
    shell.close();
    location.hash = section;
    target.scrollIntoView();
  }
  function run(input) {
    const [command,arg] = input.toLowerCase().split(/\s+/);
    switch (command) {
      case 'help': return help;
      case 'whoami': case 'about': return bio;
      case 'skills': return skills;
      case 'projects': return projects+'\nType open followed by a project number.';
      case 'contact': return contact;
      case 'ls': return 'about.txt   skills.txt   projects/   contact.json';
      case 'cat': return new Map([['about.txt',bio],['skills.txt',skills],['contact.json',contact]]).get(arg) || 'File not found. Type ls to list files.';
      case 'date': {
        const today = new Date();
        return today.toLocaleDateString('en-GB',{timeZone:'Asia/Karachi',dateStyle:'long'})+' · '+pkt.format(today)+' PKT in Mardan';
      }
      case 'uname': return 'Linux · Asim’s portfolio simulator';
      case 'echo': return input.slice(4).trimStart();
      case 'sudo': return arg === 'hire-me' ? go('contact') : 'Try sudo hire-me.';
      case 'open':
        if (/^\d+$/.test(arg)) {
          const card = projectCards[Number(arg)-1];
          if (!card) return 'Type projects to see valid numbers.';
          shell.close();
          showProject(card);
          return;
        }
        return go(arg);
      case 'clear': output.replaceChildren(); return;
      case 'exit': shell.close(); return;
      default: return 'Unknown command. Type help for a list of commands.';
    }
  }
  function submit(value) {
    const input = value.trim();
    if (!input) return;
    line.value = '';
    if (history.at(-1) !== input) history.push(input);
    if (history.length > 60) history.shift();
    pos = history.length;
    draft = '';
    print(input,true);
    const result = run(input);
    if (result !== undefined) print(result);
    if (shell.open) {
      line.focus({preventScroll:true});
      log.scrollTop = log.scrollHeight;
    }
  }
  function openTerminal(command) {
    showMenu(false);
    shell.showModal();
    line.focus({preventScroll:true});
    if (command) submit(command);
  }
  all('[data-terminal]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click',() => openTerminal(button.dataset.terminal));
  });
  all('.examples button').forEach(button => button.addEventListener('click',() => submit(button.textContent)));
  $('#command').addEventListener('submit',e => {e.preventDefault();submit(line.value)});
  line.addEventListener('keydown', e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    if (pos === history.length) draft = line.value;
    pos = Math.max(0, Math.min(history.length,pos+(e.key === 'ArrowUp' ? -1 : 1)));
    line.value = history[pos] ?? draft;
    line.setSelectionRange(line.value.length,line.value.length);
  });
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && nav.classList.contains('visible')) {
      showMenu(false);
      toggle.focus();
    }
    if (e.key !== '`' || e.altKey || e.ctrlKey || e.metaKey || e.repeat || projectView.open) return;
    if (e.target.matches('input:not(#line), textarea, [contenteditable]')) return;
    e.preventDefault();
    if (shell.open) shell.close();
    else openTerminal();
  });
})();
