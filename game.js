const $ = (selector) => document.querySelector(selector);
const start = $('#start');
const story = $('#story');
const letterScreen = $('#letterScreen');
const drawingScreen = $('#drawingScreen');
const elfWrap = $('#elfWrap');
const elf = $('#elf');
const dialogue = $('#dialogue');
const dialogueText = $('#dialogueText');
const highButton = $('#button');
const heartRain = $('#heartRain');
const progress = $('#progress');
const batTransition = $('#batTransition');

const poses = {
  smile:'02', idle:'03', walk:'05', walkTalk:'06', talk:'08', think:'09', cross:'10', kiss:'13',
  angry:'14', fallen:'15', hurt:'16', ladderOpen:'17', reach:'19', heart:'20', ladderBig:'21', climb:'24'
};
const poseUrl = (name) => `assets/poses/pose-${poses[name]}.png`;

const scenes = [
  {pose:'walk', text:'Finalmente você chegou...', mode:'enter', sfx:'step'},
  {pose:'smile', text:'Eu estava te esperando. Não que eu estivesse nervosa... claro.', mode:'idle'},
  {pose:'talk', text:'Preparei uma surpresa para você. Só preciso apertar aquele botão.', mode:'idle', button:true},
  {pose:'think', text:'Por que ele está tão alto?', mode:'idle', button:true},
  {pose:'walkTalk', text:'Tudo bem. Eu consigo.', mode:'button', button:true, sfx:'step'},
  {pose:'reach', text:'Hup!', mode:'reach', button:true, sfx:'jump'},
  {pose:'cross', text:'...foi só um aquecimento.', mode:'pause', button:true},
  {pose:'reach', text:'Agora vai!', mode:'reach', button:true, sfx:'jump'},
  {pose:'angry', text:'Mais uma.', mode:'angry', button:true},
  {pose:'reach', text:'HUP!', mode:'reach', button:true, sfx:'jump'},
  {pose:'fallen', text:'...', mode:'fall', button:true, sfx:'fall'},
  {pose:'hurt', text:'Quem foi o sádico que fez um botão tão alto?', mode:'hurt', button:true},
  {pose:'ladderOpen', text:'Espera aí.', mode:'pocket', button:true},
  {pose:'ladderBig', text:'...', mode:'ladder', button:true, sfx:'ladder'},
  {pose:'ladderBig', text:'Não questione.', mode:'ladder', button:true},
  {pose:'climb', text:'Um degrau... dois...', mode:'climb', button:true, sfx:'wood'},
  {pose:'climb', text:'Consegui!', mode:'press', button:true, pressed:true, sfx:'button'},
  {pose:'kiss', text:'Feliz aniversário, princesa.', mode:'kiss', hearts:true, sfx:'kiss'},
  {pose:'heart', text:'Tem mais uma coisinha para você...', mode:'heart', hearts:true}
];

let sceneIndex = -1;
let locked = false;
let audioContext;


function makeBats(){
  batTransition.innerHTML='';
  for(let i=0;i<34;i++){
    const bat=document.createElement('span');
    bat.className='bat';
    bat.style.setProperty('--y',`${4+(i*17)%88}%`);
    bat.style.setProperty('--delay',`${(i%9)*.055}s`);
    bat.style.setProperty('--scale',`${.55+(i%6)*.16}`);
    bat.style.setProperty('--drift',`${-34+(i%7)*11}px`);
    batTransition.appendChild(bat);
  }
}

function makeFireflies(){
  const field = $('#fireflies');
  for(let i=0;i<42;i++){
    const dot=document.createElement('i'); dot.className='firefly';
    dot.style.left=`${(i*37)%98}%`; dot.style.top=`${12+(i*53)%79}%`;
    dot.style.width=dot.style.height=`${3+(i%4)}px`;
    dot.style.setProperty('--delay',`${(i%11)*-.47}s`);
    dot.style.setProperty('--duration',`${4.5+(i%7)*.7}s`);
    field.appendChild(dot);
  }
}

function tone(freq=440,duration=.08,type='sine',volume=.035,delay=0){
  try{
    audioContext ||= new (window.AudioContext||window.webkitAudioContext)();
    const now=audioContext.currentTime+delay;
    const osc=audioContext.createOscillator(); const gain=audioContext.createGain();
    osc.type=type; osc.frequency.setValueAtTime(freq,now);
    gain.gain.setValueAtTime(0,now); gain.gain.linearRampToValueAtTime(volume,now+.01); gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(gain).connect(audioContext.destination); osc.start(now); osc.stop(now+duration+.02);
  }catch{}
}
function sound(name){
  if(name==='step'){tone(150,.07,'triangle',.025);tone(120,.07,'triangle',.02,.17)}
  if(name==='jump'){tone(260,.13,'sine',.03);tone(390,.1,'sine',.02,.08)}
  if(name==='fall'){tone(135,.16,'sawtooth',.025);tone(70,.18,'triangle',.04,.12)}
  if(name==='ladder'){[180,240,320,430].forEach((f,i)=>tone(f,.09,'square',.018,i*.07))}
  if(name==='wood'){tone(110,.08,'triangle',.025);tone(95,.08,'triangle',.025,.16);tone(125,.08,'triangle',.025,.32)}
  if(name==='button'){tone(420,.1,'sine',.035);tone(630,.18,'sine',.035,.09);tone(840,.24,'sine',.025,.18)}
  if(name==='kiss'){tone(700,.12,'sine',.025);tone(930,.2,'sine',.02,.09)}
}
function hearts(){
  heartRain.innerHTML='';
  for(let i=0;i<36;i++){const h=document.createElement('b');h.textContent='♥';h.style.setProperty('--i',i);heartRain.appendChild(h)}
}
function setScene(index){
  const scene=scenes[index];
  story.className=`story mode-${scene.mode}`;
  elf.style.opacity='0';
  setTimeout(()=>{elf.src=poseUrl(scene.pose);elf.style.opacity='1'},90);
  dialogue.style.animation='none'; void dialogue.offsetWidth; dialogue.style.animation='';
  dialogueText.textContent=scene.text;
  highButton.classList.toggle('hidden',!scene.button);
  highButton.classList.toggle('pressed',!!scene.pressed);
  heartRain.innerHTML=''; if(scene.hearts) hearts();
  progress.style.setProperty('--progress',`${((index+1)/scenes.length)*100}%`);
  if(scene.sfx) sound(scene.sfx);
  locked=true; setTimeout(()=>locked=false,scene.mode==='enter'?1400:420);
}
function nextScene(){
  if(locked) return;
  if(sceneIndex<scenes.length-1){sceneIndex++;setScene(sceneIndex)}
  else showLetter();
}
function begin(){
  start.classList.add('hidden');story.classList.remove('hidden');sceneIndex=-1;nextScene();story.focus();
}
function showLetter(){
  if(locked) return;
  locked=true;
  makeBats();
  batTransition.classList.remove('active');
  void batTransition.offsetWidth;
  batTransition.classList.add('active');
  story.classList.add('story-exit');
  setTimeout(()=>{
    letterScreen.classList.remove('hidden');
    letterScreen.classList.add('letter-enter');
  },650);
  setTimeout(()=>{
    story.classList.add('hidden');
    story.classList.remove('story-exit');
    letterScreen.classList.remove('letter-enter');
    batTransition.classList.remove('active');
    locked=false;
  },2150);
  sound('button');
}
function showDrawing(){
  letterScreen.classList.add('hidden');drawingScreen.classList.remove('hidden');hearts();sound('kiss');
}
function restart(){
  drawingScreen.classList.add('hidden');letterScreen.classList.add('hidden');story.classList.add('hidden');start.classList.remove('hidden');sceneIndex=-1;
}
$('#startButton').addEventListener('click',begin);
story.addEventListener('click',nextScene);
$('#drawingButton').addEventListener('click',showDrawing);
$('#restartButton').addEventListener('click',restart);
window.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!start.classList.contains('hidden')){e.preventDefault();begin()}else if((e.key==='Enter'||e.key===' ')&&!story.classList.contains('hidden')){e.preventDefault();nextScene()}});
makeFireflies();
makeBats();
