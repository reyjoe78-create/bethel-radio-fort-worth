const audio=document.getElementById("radioAudio");
const playButton=document.getElementById("playButton");
const playIcon=document.getElementById("playIcon");
const pauseIcon=document.getElementById("pauseIcon");
const statusText=document.getElementById("playerStatus");
const playHint=document.getElementById("playHint");
const soundwave=document.getElementById("soundwave");
const installButton=document.getElementById("installButton");
const streamUrl=(window.BETHEL_STREAM_URL||"").trim();
let installPrompt=null;

function renderPlayback(isPlaying){
  playIcon.hidden=isPlaying;
  pauseIcon.hidden=!isPlaying;
  playButton.setAttribute("aria-label",isPlaying?"Pause live radio":"Play live radio");
  playHint.textContent=isPlaying?"PAUSE":"PLAY";
  soundwave.classList.toggle("playing",isPlaying);
}

playButton.addEventListener("click",async()=>{
  if(!streamUrl){statusText.textContent="The station stream has not been configured.";return;}
  if(!audio.paused){audio.pause();renderPlayback(false);statusText.textContent="Playback paused";return;}
  try{
    if(!audio.src)audio.src=streamUrl;
    statusText.textContent="Connecting to Bethel Radio…";
    await audio.play();
    renderPlayback(true);
    statusText.textContent="You are listening live";
  }catch(error){
    renderPlayback(false);
    statusText.textContent="Could not start the stream. Please check your connection and try again.";
  }
});
audio.addEventListener("playing",()=>{renderPlayback(true);statusText.textContent="You are listening live";});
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
    album: "99.9 FM • 760 AM",
    artwork: [{ src: "./assets/icon.svg", sizes: "any", type: "image/svg+xml" }]
  });
  navigator.mediaSession.setActionHandler("play", () => audio.play().catch(() => {}));
  navigator.mediaSession.setActionHandler("pause", () => audio.pause());
  audio.addEventListener("playing", () => { navigator.mediaSession.playbackState = "playing"; });
  audio.addEventListener("pause", () => { navigator.mediaSession.playbackState = "paused"; });
}
