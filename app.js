const audio=document.getElementById("radioAudio");
const playButton=document.getElementById("playButton");
const toggleIconPath=document.getElementById("toggleIconPath");
const statusText=document.getElementById("playerStatus");
const playHint=document.getElementById("playHint");
const soundwave=document.getElementById("soundwave");
const installButton=document.getElementById("installButton");
const streamUrl=(window.BETHEL_STREAM_URL||"").trim();

const muteButton=document.getElementById("muteButton");
const volumeIcon=document.getElementById("volumeIcon");
const mutedIcon=document.getElementById("mutedIcon");
const volumeSlider=document.getElementById("volumeSlider");
const volumeValue=document.getElementById("volumeValue");
let lastAudibleVolume=80;
let installPrompt=null;

function renderVolume(){
  const isMuted=audio.muted || audio.volume===0;
  const level=isMuted?0:Math.round(audio.volume*100);
  volumeSlider.value=String(level);
  volumeSlider.style.setProperty("--volume-progress",level+"%");
  volumeValue.value=level+"%";
  volumeValue.textContent=level+"%";
  volumeIcon.hidden=isMuted;
  mutedIcon.hidden=!isMuted;
  muteButton.setAttribute("aria-label",isMuted?"Unmute volume":"Mute volume");
  muteButton.title=isMuted?"Unmute volume":"Mute volume";
}

function setVolume(level){
  const safeLevel=Math.max(0,Math.min(100,Number(level)||0));
  audio.volume=safeLevel/100;
  audio.muted=safeLevel===0;
  if(safeLevel>0)lastAudibleVolume=safeLevel;
  renderVolume();
}

volumeSlider.addEventListener("input",()=>setVolume(volumeSlider.value));
muteButton.addEventListener("click",()=>{
  if(audio.muted || audio.volume===0){
    setVolume(lastAudibleVolume||80);
  }else{
    lastAudibleVolume=Math.round(audio.volume*100)||80;
    audio.muted=true;
    renderVolume();
  }
});
setVolume(80);

function renderPlayback(isPlaying){
  toggleIconPath.setAttribute("d",isPlaying
    ? "M6.5 5h4v14h-4zM13.5 5h4v14h-4z"
    : "M8 5.6c0-1 1.1-1.5 1.9-1l10 6.4a1.2 1.2 0 0 1 0 2L9.9 19.4c-.8.5-1.9 0-1.9-1V5.6Z"
  );
  playButton.setAttribute("aria-label",isPlaying?"Pausar la transmisión":"Reproducir la transmisión");
  playHint.textContent=isPlaying?"PAUSAR":"REPRODUCIR";
  soundwave.classList.toggle("playing",isPlaying);
}

playButton.addEventListener("click",async()=>{
  if(!streamUrl){statusText.textContent="The station stream has not been configured.";return;}
  if(!audio.paused){audio.pause();renderPlayback(false);statusText.textContent="Reproducción en pausa";return;}
  try{
    if(audio.src!==streamUrl)audio.src=streamUrl;
    audio.load();
    statusText.textContent="Connecting to Bethel Radio…";
    await audio.play();
    renderPlayback(true);
    statusText.textContent="Estás escuchando en directo";
  }catch(error){
    renderPlayback(false);
    statusText.textContent="Could not start the stream. Please check your connection and try again.";
  }
});
audio.addEventListener("playing",()=>{renderPlayback(true);statusText.textContent="Estás escuchando en directo";});
audio.addEventListener("pause",()=>renderPlayback(false));
audio.addEventListener("waiting",()=>{statusText.textContent="Buffering live audio…";});
audio.addEventListener("error",()=>{renderPlayback(false);statusText.textContent="The live stream is temporarily unavailable.";});

window.addEventListener("beforeinstallprompt",event=>{
  event.preventDefault();
  installPrompt=event;
  installButton.hidden=false;
});
installButton.addEventListener("click",async()=>{
  if(!installPrompt)return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt=null;
  installButton.hidden=true;
});
window.addEventListener("appinstalled",()=>{installButton.hidden=true;});
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
if ("mediaSession" in navigator) {
  navigator.mediaSession.metadata = new MediaMetadata({
    title: "Bethel Radio Fort Worth",
    artist: "Live Radio",
    album: "99.9 FM - KFTW-LP",
    artwork: [{ src: "./assets/icon.svg", sizes: "any", type: "image/svg+xml" }]
  });
  navigator.mediaSession.setActionHandler("play", () => audio.play().catch(() => {}));
  navigator.mediaSession.setActionHandler("pause", () => audio.pause());
  audio.addEventListener("playing", () => { navigator.mediaSession.playbackState = "playing"; });
  audio.addEventListener("pause", () => { navigator.mediaSession.playbackState = "paused"; });
}
