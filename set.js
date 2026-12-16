"use strict";
const EDE_SET_MAX = 18;
async function readSet(fragment) {
  if (!fragment.startsWith("#b=") || fragment.length > 1300 || !/^[A-Za-z0-9_-]+$/.test(fragment.slice(3))) throw new Error("QR_FORMAT");
  const raw=fragment.slice(3).replace(/-/g,"+").replace(/_/g,"/");
  if (typeof DecompressionStream !== "function") throw new Error("BROWSER");
  const bytes=Uint8Array.from(atob(raw), c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  const reader=stream.getReader(), chunks=[];
  let n=0;
  try {
    for (;;) {
      const step=await reader.read();
      if (step.done) break;
      n+=step.value.byteLength;
      if (n>6100) throw new Error("QR_TOO_LARGE");
      chunks.push(step.value);
    }
  } finally {await reader.cancel().catch(()=>{});reader.releaseLock();}
  const val=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await new Blob(chunks).arrayBuffer()));
  if (!Array.isArray(val)||!val.length||val.length>EDE_SET_MAX||val.some(t=>typeof t!=="string"||!t||t!==t.trim()||Array.from(t).length>240||/[\u0000-\u001F\u007F]/.test(t))) throw new Error("QR_DATA");
  return val;
}
if(typeof module==="object"&&module.exports) module.exports={readSet};
if(typeof document!=="undefined"){
  const by=id=>document.getElementById(id);
  let rows=[], generation=0,active=null;
  const synth=window.speechSynthesis;
  const available=Boolean(synth&&window.SpeechSynthesisUtterance);
  function stop(){generation++; active=null; if(available)synth.cancel();by("status").textContent="";}
  function play(start,sequence){
    if(!available){by("status").textContent="このブラウザでは音声を再生できません。";return;}
    stop();
    const ticket=generation;
    function one(i){
      if(ticket!==generation||i>=rows.length)return;
      const u=new SpeechSynthesisUtterance(rows[i]);
      u.lang="en-US";u.rate=Number(by("speed").value)||1;
      const voices=synth.getVoices();
      const voice=voices.find(x=>/^en-US$/i.test(x.lang)&&x.localService)||voices.find(x=>/^en-US$/i.test(x.lang))||voices.find(x=>/^en\b/i.test(x.lang));
      if(voice)u.voice=voice;
      u.onstart=()=>{if(ticket===generation)by("status").textContent="問"+(i+1)+"を再生中";};
      u.onend=()=>{if(ticket!==generation)return; if(sequence&&i+1<rows.length)one(i+1); else {active=null;by("status").textContent="再生終了";}};
      u.onerror=()=>{if(ticket===generation){active=null;by("status").textContent="再生できませんでした。この問のボタンからもう一度お試しください。";}};
      active=u;synth.speak(active);
    }
    one(start);
  }
  async function load(){
    stop();const id=generation;rows=[];by("controls").hidden=true;by("list").replaceChildren();by("status").textContent="QRを確認中です。";
    try{
      const data=await readSet(location.hash);if(id!==generation)return;rows=data;
      rows.forEach((line,i)=>{
        const li=document.createElement("li"), listen=document.createElement("button"), reveal=document.createElement("button"), text=document.createElement("p");
        listen.type="button";listen.textContent="問"+(i+1)+"を聞く";listen.disabled=!available;listen.onclick=()=>play(i,false);
        reveal.type="button";reveal.textContent="英文を表示";reveal.setAttribute("aria-expanded","false");
        text.lang="en";text.hidden=true;text.textContent=line;text.id="line-"+(i+1);reveal.setAttribute("aria-controls",text.id);
        reveal.onclick=()=>{text.hidden=!text.hidden;reveal.textContent=text.hidden?"英文を表示":"英文を隠す";reveal.setAttribute("aria-expanded",String(!text.hidden));};
        li.append(listen," ",reveal,text);by("list").append(li);
      });
      by("controls").hidden=false;by("all").disabled=!available;by("stop").disabled=!available;
      by("status").textContent=available?rows.length+"問あります。":"英文は表示できますが、このブラウザでは音声を再生できません。";
    }catch(e){if(id===generation)by("status").textContent=e.message==="BROWSER"?"新しいSafariまたはChromeで開いてください。":"QRを開けませんでした。プリントのQRをもう一度読み取ってください。";}
  }
  by("all").onclick=()=>play(0,true);by("stop").onclick=stop;by("speed").onchange=stop;
  window.addEventListener("hashchange",load);window.addEventListener("pagehide",stop);
  load();
}
