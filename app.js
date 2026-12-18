const audio=document.getElementById("radioAudio");
const playButton=document.getElementById("playButton");
const playIcon=document.getElementById("playIcon");
const pauseIcon=document.getElementById("pauseIcon");
const statusText=document.getElementById("playerStatus");
const playHint=document.getElementById("playHint");
const soundwave=document.getElementById("soundwave");
const installButton=document.getElementById("installButton");
const streamUrl=(window.BETHEL_STREAM_URL||"").trim();

/* RadioBOSS now-playing data */
const currentTrackTitle=document.getElementById("currentTrackTitle");
const currentTrackArtist=document.getElementById("currentTrackArtist");
const nextTrackRow=document.getElementById("nextTrackRow");
const nextTrackTitle=document.getElementById("nextTrackTitle");
const recentTracks=document.getElementById("recentTracks");
const musicUpdated=document.getElementById("musicUpdated");

function setTrackUnavailable(message){
  currentTrackTitle.textContent=message;
  currentTrackArtist.textContent="Bethel Radio Fort Worth";
  nextTrackRow.hidden=true;
  recentTracks.innerHTML='<li class="empty-track">Song history will appear when RadioBOSS metadata is connected.</li>';
  musicUpdated.textContent="Not connected";
}

function trackAttributes(value){
  return value && value["@attributes"] ? value["@attributes"] : (value || {});
}

function renderRecentTracks(tracks){
  recentTracks.replaceChildren();
  const list=(Array.isArray(tracks)?tracks:[]).slice(0,5);
  if(!list.length){
    const li=document.createElement("li");
    li.className="empty-track";
    li.textContent="No recently played songs are available yet.";
    recentTracks.append(li);
    return;
  }
  list.forEach((track,index)=>{
    const li=document.createElement("li");
    const num=document.createElement("span");
    num.className="recent-track-index";
    num.textContent=String(index+1).padStart(2,"0");
    const copy=document.createElement("div");
    copy.className="recent-track-copy";
    const title=document.createElement("strong");
    title.textContent=track.tracktitle || track.title || "Unknown track";
    copy.append(title);
    if(track.trackartist){
      const artist=document.createElement("span");
      artist.textContent=track.trackartist;
      copy.append(artist);
    }
    li.append(num,copy);
    recentTracks.append(li);
  });
}

async function loadRadioBossMusic(){
  try{
    const response=await fetch("./api/now-playing",{headers:{Accept:"application/json"},cache:"no-store"});
    const data=await response.json();
    if(!response.ok || !data.configured){
      setTrackUnavailable(data.message || "Song information is not configured yet.");
      return;
    }
    const current=trackAttributes(data.currenttrack_info);
    currentTrackTitle.textContent=current.TITLE || data.nowplaying || data.autodj_title || "Bethel Radio is live";
    currentTrackArtist.textContent=current.ARTIST || (data.live ? "Live broadcast" : "Now on Bethel Radio");
    const next=trackAttributes(data.nexttrack_info);
    const nextName=next.TITLE
      ? [next.ARTIST,next.TITLE].filter(Boolean).join(" — ")
      : (data.nexttrack || "");
    nextTrackTitle.textContent=nextName;
    nextTrackRow.hidden=!nextName;
    renderRecentTracks(data.recent);
    musicUpdated.textContent="Updated just now";
    if("mediaSession" in navigator && typeof MediaMetadata!=="undefined"){
      navigator.mediaSession.metadata=new MediaMetadata({
        title:current.TITLE || data.nowplaying || "Bethel Radio Fort Worth",
        artist:current.ARTIST || "99.9 FM - KFTW-LP",
        album:current.ALBUM || "Bethel Radio Fort Worth",
        artwork:[{src:"./assets/icon.svg",sizes:"any",type:"image/svg+xml"}]
      });
    }
  }catch(error){
    setTrackUnavailable("Song information temporarily unavailable.");
    musicUpdated.textContent="Retrying…";
  }
}

loadRadioBossMusic();
window.setInterval(loadRadioBossMusic,30000);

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
    album: "99.9 FM - KFTW-LP",
    artwork: [{ src: "./assets/icon.svg", sizes: "any", type: "image/svg+xml" }]
  });
  navigator.mediaSession.setActionHandler("play", () => audio.play().catch(() => {}));
  navigator.mediaSession.setActionHandler("pause", () => audio.pause());
  audio.addEventListener("playing", () => { navigator.mediaSession.playbackState = "playing"; });
  audio.addEventListener("pause", () => { navigator.mediaSession.playbackState = "paused"; });
}
