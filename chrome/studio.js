"use strict";
const $=s=>document.querySelector(s), statusText=s=>$("#status").textContent=s;
const save=$("#save"),canvas=$("canvas"),ctx=canvas.getContext("2d"),video=$("video");
let output,viewUrl;
const png=()=>new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
save.onclick=async()=>{
 const file=output||await png();if(!file)return;
 const a=document.createElement("a");a.href=URL.createObjectURL(file);
 a.download="Screen-Khan-"+new Date().toISOString().replace(/[:.]/g,"-")+(output?".webm":".png");
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
};
async function editor(id){
 $("#record").hidden=true;$("#title").textContent="Edit screenshot";
 const data=(await chrome.storage.session.get(id))[id];
 if(!data){statusText("Screenshot expired. Capture the page again.");return}
 const original=new Image(); original.src=data;await original.decode();await chrome.storage.session.remove(id);
 $("#editor").hidden=save.hidden=false;save.textContent="Save PNG";
 let mode="crop",from=null,snapshot,history=[];
 function load(b){canvas.width=b.width;canvas.height=b.height;ctx.drawImage(b,0,0)}
 function restore(frame){canvas.width=frame.width;canvas.height=frame.height;ctx.putImageData(frame,0,0)}
 function select(action){
  mode=action;
  for(const key of ["crop","draw"])$("#"+key).setAttribute("aria-pressed",String(key===mode));
  statusText(mode==="crop"?"Drag across the area to keep.":"Drag to draw. Use the color picker to change the pen.");
 }
 for(const name of ["crop","draw"])$("#"+name).onclick=()=>select(name);
 $("#undo").onclick=()=>{if(history.length)restore(history.pop());$("#undo").disabled=!history.length};
 $("#reset").onclick=()=>{load(original);history=[];$("#undo").disabled=true;select("crop")};
 $("#copy").onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({"image/png":png()})]);statusText("Copied.")}catch{statusText("Clipboard blocked. Save the PNG instead.")}};
 const point=e=>{const b=canvas.getBoundingClientRect();return [Math.max(0,Math.min(canvas.width,Math.round((e.clientX-b.left)*canvas.width/b.width))),Math.max(0,Math.min(canvas.height,Math.round((e.clientY-b.top)*canvas.height/b.height)))]};
 canvas.onpointerdown=e=>{
  if(e.button!==0||from)return;
  canvas.setPointerCapture(e.pointerId);from=point(e);snapshot=ctx.getImageData(0,0,canvas.width,canvas.height);
  ctx.beginPath();ctx.moveTo(...from);ctx.lineWidth=Math.max(3,canvas.width/420);ctx.lineCap="round";ctx.strokeStyle=$("input[type=color]").value;
 };
 canvas.onpointermove=e=>{
  if(!from)return;const [x,y]=point(e);
  if(mode==="draw"){ctx.lineTo(x,y);ctx.stroke()}
  else{ctx.putImageData(snapshot,0,0);ctx.strokeStyle="#02b6ff";ctx.strokeRect(...from,x-from[0],y-from[1])}
 };
 canvas.onpointercancel=()=>{if(from)restore(snapshot);from=null};
 canvas.onpointerup=e=>{
  if(!from)return;const [x,y]=point(e),[a,b]=from;from=null;
  if(mode==="crop"){
   ctx.putImageData(snapshot,0,0);if(Math.min(Math.abs(x-a),Math.abs(y-b))<3)return;
   restore(ctx.getImageData(Math.min(a,x),Math.min(b,y),Math.abs(x-a),Math.abs(y-b)));
  }
  history.push(snapshot);if(history.length>5)history.shift();$("#undo").disabled=false;
 };
 $("#reset").click();
}
let sources=[],mix,rec,timer,elapsed=0,mark=0;
function cleanup(){
 clearInterval(timer);for(const s of sources)s.getTracks().forEach(t=>t.stop());sources=[];
 if(mix){mix.close();mix=null}
 $("#pause").hidden=$("#stop").hidden=true;$("#start").hidden=false;$("#start").disabled=false;
 $("#sound").disabled=$("#mic").disabled=false;
}
function tick(){
 const seconds=Math.floor((elapsed+(rec?.state==="recording"?performance.now()-mark:0))/1000);
 $("#clock").value=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
}
$("#start").onclick=async()=>{
 $("#start").disabled=$("#mic").disabled=$("#sound").disabled=true;
 try{
  const stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:$("#sound").checked});
  sources.push(stream);
  if($("#mic").checked)sources.push(await navigator.mediaDevices.getUserMedia({audio:true}));
  const track=stream.getVideoTracks()[0];if(track.readyState!=="live")throw Error("Sharing ended");
  const combined=new MediaStream([track]),audio=sources.filter(s=>s.getAudioTracks().length);
  if(audio.length===1)combined.addTrack(audio[0].getAudioTracks()[0]);
  if(audio.length>1){
   mix=new AudioContext();await mix.resume();const dest=mix.createMediaStreamDestination();
   for(const s of audio)mix.createMediaStreamSource(s).connect(dest);
   combined.addTrack(dest.stream.getAudioTracks()[0]);
  }
  rec=new MediaRecorder(combined,{mimeType:"video/webm"});
  const chunks=[];
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=()=>{
   cleanup();video.srcObject=null;
   if(!chunks.length){statusText("No frames received. Try again.");return}
   output=new Blob(chunks,{type:"video/webm"});if(viewUrl)URL.revokeObjectURL(viewUrl);
   video.src=viewUrl=URL.createObjectURL(output);video.controls=true;video.muted=false;
   save.hidden=false;statusText("Recording ready. Preview it or save the WebM file.");
  };
  track.onended=()=>{if(rec.state!=="inactive")rec.stop()};
  rec.start(1000);video.srcObject=stream;video.controls=false;video.hidden=false;video.muted=true;video.play().catch(()=>{});
  save.hidden=$("#start").hidden=true;$("#pause").hidden=$("#stop").hidden=false;$("#pause").textContent="Pause";
  elapsed=0;mark=performance.now();tick();timer=setInterval(tick,250);
  statusText($("#sound").checked&&!stream.getAudioTracks().length?"Recording without shared audio. This source did not provide it.":"Recording · "+(audio.length?"Audio on":"Video only"));
 }catch(e){cleanup();statusText("Recording did not start. Check your selection and permissions.");}
};
$("#pause").onclick=()=>{
 if(rec.state==="recording"){elapsed+=performance.now()-mark;rec.pause();$("#pause").textContent="Resume";statusText("Paused")}
 else if(rec.state==="paused"){mark=performance.now();rec.resume();$("#pause").textContent="Pause";statusText("Recording")}
};
$("#stop").onclick=()=>{if(rec?.state!=="inactive")rec.stop()};
if(location.hash)editor(location.hash.slice(1)).catch(()=>statusText("Could not load image. Capture again."));
