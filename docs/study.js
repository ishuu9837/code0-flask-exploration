'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const arrow = '<svg aria-hidden="true"><use href="#out"/></svg>';
const repo = 'https://github.com/ishuu9837/code0-flask-exploration';
const flask = 'https://github.com/pallets/flask/blob/49943b5a94413a530761350f04e896f76e8d620e/';
const menu = $('.menu');
function toggleMenu(open) {
  $('#navigation').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.onclick = () => toggleMenu(!$('#navigation').classList.contains('open'));
$$('header a').forEach(a => a.onclick = () => toggleMenu(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#navigation').classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const observe = new IntersectionObserver(entries => entries.forEach(entry => {
  if (!entry.isIntersecting) return;
  const name = entry.target.id === 'pilot' ? 'prd' : entry.target.id;
  $$('nav a').forEach(a => {
    a.classList.toggle('active', a.hash === '#' + name);
    if (a.classList.contains('active')) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}), {rootMargin:'-35% 0px -45% 0px'});
$$('main section').forEach(section => observe.observe(section));

function choices(selector, display) {
  const buttons = $$(selector);
  const set = i => {
    buttons.forEach((button, j) => button.setAttribute('aria-pressed', String(i === j)));
    display(i);
  };
  buttons.forEach((button, i) => button.onclick = () => set(i));
  set(buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true'));
  return set;
}

// A replay of observed probe output. The browser never executes the checkout.
choices('.seg button', i => {
  $('.trace').dataset.path = i === 0 ? 'run' : 'skip';
  $('#outcome').textContent = ['View ran · Body “view”','View skipped · Empty body','View skipped · Body “hello”'][i];
});
const findings = [
  ['Was the checkout connected?',
   'Files showed no connected repositories. Git Tree reported that the folder was not a repository, while Chat could still read the local files.',
   'Git resolved main at 49943b5. The team index remained unverified. A local read and an indexed trace need separate status indicators.',
   ['sidebar','Code0 Files showing no connected repositories'],repo,'Open verification code'],
  ['Where does a route get its view?',
   'Chat led from the route decorator in scaffold.py to the application registry in sansio/app.py.',
   'Lines 654–662 add the URL rule to the map and store the callable separately. The endpoint lookup happens at request time.',
   'self.url_map.add(rule_obj)\n…\nself.view_functions[endpoint] = view_func',flask+'src/flask/sansio/app.py#L654-L662','Read the registry'],
  ['Why did the view never run?',
   'Chat pointed to the identity check in full_dispatch_request. Only a None result enters dispatch_request.',
   'The upstream early-return test recorded events 1 and 2. Neither the third hook nor the view added its marker.',
   ['dispatch','Flask app.py lines 1049 to 1054 with the None guard highlighted'],flask+'src/flask/app.py#L1049-L1054','Inspect the guard'],
  ['How does the project run its tests?',
   'Chat connected the Actions matrix to TOX_ENV, then traced the tox configuration to pytest.',
   'The command appears at line 43 of tests.yaml. Four focused tests passed locally under Python 3.12. I did not run the entire matrix.',
   'uv run --locked --no-default-groups --group dev tox run\n\nLocal check    4 passed',flask+'.github/workflows/tests.yaml#L13-L45','Read the CI workflow'],
  ['Does an empty string change the result?',
   'Chat predicted that the view would be skipped and the after hook would still run. Its cited test used “hello”, so that prediction needed a separate check.',
   'The probe returned an empty body with HTTP 200. The first and after hooks ran. A truthiness check would have produced a different result.',
   ['test','The Flask test asserts a hello response and events one and two'],repo+'/blob/main/probe.py','Read the three-case probe']
];
const picture = ([name,alt]) => '<button class="shot" data-picture="'+name+'" aria-label="Enlarge screenshot"><img src="images/'+name+'.png" alt="'+alt+'"></button>';
choices('.questions button', i => {
  const [heading,help,check,visual,url,link] = findings[i];
  $('#answer').innerHTML = '<h3>'+heading+'</h3><p><strong>Code0</strong> · '+help+'</p>'+
    (i === 0 ? '<div class="shots">'+picture(visual)+picture(['history','Code0 reporting that the folder has no Git history'])+'</div>' :
      Array.isArray(visual) ? picture(visual) : '<pre>'+visual+'</pre>')+
    '<p><strong>Independent check</strong> · '+check+'</p><a href="'+url+'">'+link+arrow+'</a>';
});

const opportunities = [
 ['Branch evidence','A possible call can look inevitable. Show the condition that decides whether it runs and link the supporting assertion.',5,4],
 ['Workspace readiness','Local reads can work while Git detection fails. Test each capability separately and resume the requested action.',5,4],
 ['Revision check','A saved plan can reference an outdated signature. Compare it with the current checkout before approval.',5,3],
 ['Revision beside the folder','Two checkouts can have similar labels. Show the branch and commit next to the active folder.',4,5],
 ['Assertion preview','A test name can promise more than the test checks. Show the actual assertion and explain why it matched.',4,4],
 ['Index visibility preview','A developer can share the wrong checkout. Confirm the team destination and included repositories before indexing.',4,4],
 ['Dynamic handler candidates','A registry can hide the callable behind an endpoint. Link possible registrations and explain the uncertainty.',5,2],
 ['Focused dependency graph','A large graph can hide a change boundary. Select two symbols and collapse unrelated nodes.',4,3],
 ['Local and CI comparison','A local test run can differ from CI. Link the test to its workflow job and environment requirements.',4,3],
 ['Shallow history warning','A shallow checkout may omit earlier changes. Mark where history stops and explain missing comparisons.',3,5],
 ['Saved investigation path','Reviewers often retrace the same path. Attach an ordered set of source references to a plan.',3,4],
 ['Example drift detection','Framework examples can fall behind API changes. Flag example calls that disagree with local signatures.',3,2]
].map(([name,description,impact,feasibility],index)=>[name,description,impact,feasibility,2*impact+feasibility,index]);
function rank(column, direction){
  const sorted = [...opportunities].sort((a,b)=>direction*(a[column]-b[column]) || a[5]-b[5]);
  $('.ranking tbody').innerHTML = sorted.map(([name,,impact,feasibility,score,id])=>
    '<tr><td><button data-opportunity="'+id+'"><span>'+String(id+1).padStart(2,'0')+'</span>'+name+'</button></td><td>'+impact+'</td><td>'+feasibility+'</td><td><div class="score"><b>'+score+'</b><i style="--pct:'+score*100/15+'%"></i></div></td></tr>').join('');
}
rank(4,-1);
$$('[data-sort]').forEach(button => button.onclick = () => {
  const th = button.parentElement;
  const up = th.getAttribute('aria-sort') === 'descending';
  $$('[aria-sort]').forEach(t=>t.removeAttribute('aria-sort'));
  th.setAttribute('aria-sort',up ? 'ascending' : 'descending');
  rank(+button.dataset.sort,up ? 1 : -1);
});

const steps = [
 ['Compare paths','if rv is None:\n    rv = self.dispatch_request(ctx)','An empty string skips dispatch. The request still reaches finalize_request.','Inspect the test'],
 ['Inspect evidence','assert rv == b"hello"\nassert evts == [1, 2]','This assertion covers a nonempty string. A separate check is needed for an empty body.','Preview the plan'],
 ['Preview handoff','app.py          1049–1054\ntest_basic.py    736–760','Preserve the distinction between None and an empty string. Check that the after hook runs in both cases.','Compare again']
];
const setStep = choices('.steps button',i=>{
  const [title,sample,explanation,action] = steps[i];
  $('#state').innerHTML='<h3>'+title+'</h3><pre>'+sample+'</pre><p>'+explanation+'</p><button class="link">'+action+' →</button>';
  $('#state button').onclick=()=>{setStep((i+1)%3);$('#state button').focus({preventScroll:true});};
});
const dialog = $('dialog');
function showDocument(content){
  $('.document').innerHTML=content;
  $('.document h2').id='dialog-title';
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#dismiss').focus({preventScroll:true});
}
$('#dismiss').onclick=()=>dialog.close();
dialog.addEventListener('click', e=>{
  if(e.target!==dialog)return;
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.open)showDocument(document.getElementById(b.dataset.open).innerHTML);
  if(b.dataset.picture)showDocument('<h2>'+b.querySelector('img').alt+'</h2>'+b.querySelector('img').outerHTML);
  if(b.dataset.opportunity!==undefined){
    const i=Number(b.dataset.opportunity);
    const [name,description,impact,effort,score]=opportunities[i];
    showDocument('<h2>'+name+'</h2><p>'+description+'</p><h3>Priority score</h3><p>2 × '+impact+' impact + '+effort+' feasibility = <strong>'+score+' / 15</strong></p>'+
      (i<3?'<button class="link" data-open="proposal'+(i+1)+'">Read the full proposal →</button>':''));
  }
});
document.fonts.ready.then(() => { document.documentElement.dataset.ready = 'true'; });
