function jsonResponse(body,status=200){
  return new Response(JSON.stringify(body),{
    status,
    headers:{
      "content-type":"application/json; charset=utf-8",
      "cache-control":"no-store, max-age=0",
      "x-content-type-options":"nosniff"
    }
  });
}

function getTrackAttributes(track){
  return track && track["@attributes"] ? track["@attributes"] : {};
}

// Deploy trigger: RadioBOSS now-playing integration.
// Production refresh requested after the RadioBOSS API secret was added.

export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname==="/api/now-playing"){
      if(request.method!=="GET") return jsonResponse({error:"Method not allowed"},405);
      const base=(env.RADIOBOSS_API_BASE_URL||"https://c25.radioboss.fm").replace(/\/+$/,"");
      const stationId=(env.RADIOBOSS_STATION_ID||"419").trim();
      const apiKey=(env.RADIOBOSS_API_KEY||"").trim();

      if(!stationId || !apiKey){
        return jsonResponse({
          configured:false,
          message:"Add the RadioBOSS API Key in Cloudflare to display song information. Station ID 419 and server c25.radioboss.fm are already configured."
        },503);
      }

      try{
        const endpoint=base+"/api/info/"+encodeURIComponent(stationId)+"?key="+encodeURIComponent(apiKey);
        const upstream=await fetch(endpoint,{headers:{accept:"application/json"}});
        if(!upstream.ok){
          return jsonResponse({configured:false,message:"RadioBOSS did not return playlist information. Check the API URL, Station ID and API Key."},502);
        }
        const data=await upstream.json();
        if(data.error || data.status==="error"){
          return jsonResponse({configured:false,message:"RadioBOSS rejected the API request. Check the Station ID and API Key."},502);
        }
        const current=getTrackAttributes(data.currenttrack_info);
        const next=getTrackAttributes(data.nexttrack_info);
        const recent=(Array.isArray(data.recent)?data.recent:[]).slice(0,5).map(track=>({
          title:track.title||"",
          tracktitle:track.tracktitle||"",
          trackartist:track.trackartist||"",
          started:track.started||""
        }));
        return jsonResponse({
          configured:true,
          nowplaying:data.nowplaying||"",
          autodj_title:data.autodj_title||"",
          live:!!data.live,
          currenttrack_info:{"@attributes":current},
          nexttrack:data.nexttrack||"",
          nexttrack_info:{"@attributes":next},
          recent
        });
      }catch(error){
        return jsonResponse({configured:false,message:"Could not reach RadioBOSS. Please try again shortly."},502);
      }
    }
    return env.ASSETS.fetch(request);
  }
};