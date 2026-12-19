const openStudio=path=>chrome.tabs.create({url:chrome.runtime.getURL("studio.html"+path)});
document.querySelector("#video").onclick=()=>openStudio("");
document.querySelector("#shot").onclick=async()=>{
 try{
  const image=await chrome.tabs.captureVisibleTab(undefined,{format:"png"});
  const id=crypto.randomUUID();
  await chrome.storage.session.set({[id]:image});
  await openStudio("#"+id);
 }catch(e){document.querySelector("small").textContent="Could not capture this tab. Try a normal webpage or a smaller window."}
};
