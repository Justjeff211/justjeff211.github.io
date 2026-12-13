
(() => {
'use strict';
const base = new URL('../', document.currentScript.src);
const topics=[
['Recruiter overview','recruiter recruiting hiring manager employers summary highlights strongest','Mojalefa is a Field Service Engineer developing cybersecurity and cloud security skills. Start with three projects, his experience and CV.','recruiter/'],
['Stoneage explorer','interactive map explorer diagram telemetry flows','Follow the endpoint, network and identity evidence alongside the three SIEMs.','architecture.html#explorer'],
['Design decisions','decisions choices tradeoffs why design','See why shared services were separated from endpoints and how the cost of a lab influenced the build.','workbench.html#decisions'],
['Engineering workbench','workbench mailshield progress current building devsecops automation','MailShield is in development. Sentinel Hub is paused after network and identity verification. DevSecOps is a developing skill.','workbench.html'],
['Lessons from the work','lessons mistakes setbacks field loop troubleshooting','Read how a switch loop complicated an investigation and why the time range matters in Splunk.','journal.html#lessons'],
['Behind JustJeff Cyber','behind purpose motivation','Mojalefa keeps a record of what he tried, how he tested it and what he would change.','behind.html'],
['Cloud security','cloud azure infrastructure','In Stoneage, Mojalefa built a hub-and-spoke network using Bicep and Azure CLI, then verified telemetry in three SIEMs.','stoneage.html#decisions'],
['Technical library','library evidence documentation','Explore diagrams, detections, reports and credentials.','library.html'],
['About Mojalefa','about mojalefa who jeff justjeff letsoara introduction bio','Meet Mojalefa and find out why he started building security labs.','index.html#about'],
['Investigations','writeups cases analysis reports investigations dfir','Read the security investigations and technical write-ups.','writeups.html'],
['Stoneage Logistics','azure cloud sentinel infrastructure lab stoneage logistics hybrid bicep soc enterprise explain','Mojalefa built a hybrid SOC lab for a fictional logistics company. See how Windows and Linux events reached three SIEMs.','stoneage.html'],
['Sentinel Hub Lab','azure hub spoke sentinel design decisions networking','See why Mojalefa paused his Azure build after verifying networking and identity.','index.html#sentinel-hub'],
['Conti · TryHackMe lab','conti ransomware investigation findings splunk incident sysmon','A simulated investigation in a lab VM. Start with the unusual executable path and follow the timeline.','conti.html'],
['Detection library','detection engineering detections queries query rules kql spl email phishing splunk hunting','Inspect the failed-logon rule and email detections, including evidence and false positives.','detections.html'],
['Architecture library','network diagrams architecture networking topology designs','Explore seven network designs and their trade-offs.','architecture.html'],
['Credentials','sc-200 security+ cysa+ az-900 sc-900 certificates certs certifications qualifications credentials earned badges','Check the five professional certifications and additional earned credentials with issuer links.','certifications.html'],
['Experience','field service engineer job history experience background employment career support journey','See professional support roles and volunteer training separately.','journey.html'],
['Public CV','cv resume résumé download','Open the PDF version of Mojalefa’s CV.','assets/cv/Mojalefa-Letsoara-CV.pdf'],
['Contact','contact hire hiring message connect','Use the portfolio contact form.','index.html#contact'],
['Journal','journal posts writing blog','Open Mojalefa’s personal journal.','journal.html'],
['2026 in review','2026 review year reflection retrospective','Read Mojalefa’s personal account of the year.','year-in-review/2026/'],
['Technical skills','expertise skills tools iam identity','Explore technical skills and areas in development.','skills.html'],
['Projects','projects portfolio work builds','Start with Stoneage Logistics, the Enterprise SOC Portfolio and Sentinel Hub.','index.html#flagship']
];
const launcher = document.createElement('button');
launcher.id = 'ares-open';
launcher.type = 'button';
launcher.title = 'Open Ares portfolio guide';
launcher.setAttribute('aria-label', launcher.title);
launcher.setAttribute('aria-haspopup', 'dialog');
launcher.setAttribute('aria-controls', 'ares');
launcher.innerHTML = `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
 <path stroke="#9db9ff" stroke-width="2" d="M20 6v6M4 20v6m32-6v6" stroke-linecap="round"/>
 <circle cx="20" cy="5" r="3" fill="#f5c518"/>
 <rect x="6" y="10" width="28" height="24" rx="9" fill="#e8ecf6"/>
 <rect x="9" y="14" width="22" height="13" rx="6" fill="#0d1428"/>
 <path stroke="#9db9ff" stroke-width="3.6" d="M15 19v3m10-3v3" stroke-linecap="round"/>
 <path stroke="#1c2742" stroke-width="1.7" d="M17 30q3 2 6 0" stroke-linecap="round"/>
</svg>`;
const panel = document.createElement('dialog');
panel.id = 'ares';
panel.setAttribute('aria-labelledby','ares-title');
panel.innerHTML = `
 <header><h2 id="ares-title">Ares<span>.</span></h2>
 <button type="button" aria-label="Close Ares" autofocus>×</button></header>
 <p>Hey, I’m Ares. I can help you explore Mojalefa’s work. What would you like to know?</p>
 <form role="search">
 <input type="search" aria-label="Search the portfolio" placeholder="Try “Azure lab”" maxlength="180" required>
 <button>Find</button></form>
 <div class="ares-quick"><button>I’m a recruiter</button><button>Strongest projects</button><button>Cloud security</button><button>Explain Stoneage</button><button>Detection engineering</button><button>Credentials</button><button>Download CV</button><button>Contact</button></div>
 <div class="ares-results" aria-live="polite"></div>
 <small>Answers from portfolio sources · Local search</small>`;
document.body.append(launcher,panel);
const input=panel.querySelector('input');
const results=panel.querySelector('.ares-results');
launcher.onclick=()=>panel.showModal();
panel.querySelector('header button').onclick=()=>panel.close();
panel.addEventListener('click',e=>{
  if(e.target.closest('a')) panel.close();
  if(e.target===panel){
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) panel.close();
  }
});
// An already installed browser model can rank the published sources.
// Only the reviewed answers and their links are shown. No remote requests.
const model = globalThis.LanguageModel;
const label = panel.querySelector('small');
let localAI = false, request = 0;
async function checkModel() {
  try {
    if (model && await model.availability() === 'available') {
      localAI = true;
      label.textContent = 'On-device AI search · Answers from portfolio sources';
    }
  } catch { /* Local search works independently of the browser model. */ }
}
checkModel();
async function rank(query, token) {
  let session;
  const signal = AbortSignal.timeout(4500);
  try {
    session = await model.create({signal});
    const sources = topics.map(([title,,copy],i)=>i+' '+title+' '+copy).join('\n');
    const output = await session.prompt('Return only the integer ID of the single best matching source for the following question. Return -1 for no match. Sources:\n'+sources+'\nQuestion: '+JSON.stringify(query), {signal});
    if (token !== request || !panel.open || !/^\d+$/.test(output.trim())) return;
    const topic = topics[Number(output)];
    if (topic) render([{topic}]);
  } catch { label.textContent = 'Answers from portfolio sources · Local search'; }
  finally { session?.destroy(); }
}
panel.addEventListener('close',()=>request++);
input.addEventListener('input',()=>request++);
function search(query, quick=false) {
  const token=++request;
  const words=new Set(query.toLowerCase().match(/[\p{L}\d]+(?:-\d+|\+)?/gu)||[]);
  const hits=topics.map(topic=>({topic,score:topic[1].split(' ').filter(w=>words.has(w)).length}))
    .filter(hit=>hit.score).sort((a,b)=>b.score-a.score);
  if (words.has('stoneage')) hits.sort((a,b)=>Number(b.topic[0]==='Stoneage Logistics')-Number(a.topic[0]==='Stoneage Logistics'));
  if (words.has('cloud') && words.has('security')) hits.sort((a,b)=>Number(b.topic[0]==='Cloud security')-Number(a.topic[0]==='Cloud security'));
  if (words.has('projects')) hits.sort((a,b)=>Number(b.topic[0]==='Projects')-Number(a.topic[0]==='Projects'));
  if (localAI && !quick && (!hits.length || (words.size > 2 && hits[0].score < 2))) {
    results.replaceChildren();
    results.textContent='Finding a source on this device…';
    rank(query,token).finally(()=>{
      if (request===token && !results.querySelector('article')) render(hits);
    });
    return;
  }
  render(hits);
}
function render(hits) {
  results.replaceChildren();
  if(!hits.length) results.textContent='Try “about”, “Sentinel Hub”, “architecture” or “journal”.';
  for(const {topic:[title,,copy,path]} of hits.slice(0,2)){
    const card=document.createElement('article');
    const link=document.createElement('a');
    const text=document.createElement('p');
    link.href=new URL(path,base);
    if(path.endsWith('.pdf')){
      link.download='';
      link.search='?v=20261212';
    }
    link.textContent=title+' ↗';
    text.textContent=copy;
    card.append(link,text);
    results.append(card);
  }
  input.blur();
  results.querySelector('a')?.focus({preventScroll:true});
  panel.scrollTop=results.offsetTop-88;
}
panel.querySelector('form').onsubmit=e=>{e.preventDefault();search(input.value)};
panel.querySelectorAll('.ares-quick button').forEach(btn=>{
  btn.onclick=()=>{input.value=btn.textContent;search(input.value,true)};
});
})();
