export async function onRequest(context){
  const key=context.env.YOUTUBE_API_KEY, ch=context.env.YOUTUBE_CHANNEL_ID;
  if(!key||!ch)return new Response(JSON.stringify({items:[],error:"Missing env"}),{headers:{"Content-Type":"application/json"}});
  try{
    const r1=await fetch(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${ch}&key=${key}`);
    const d1=await r1.json();
    const up=d1.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if(!up)return new Response(JSON.stringify({items:[]}),{headers:{"Content-Type":"application/json"}});
    const r2=await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=25&playlistId=${up}&key=${key}`);
    const d2=await r2.json();
    const items=(d2.items||[]).map(i=>({videoId:i.snippet.resourceId.videoId,title:i.snippet.title,thumbnail:i.snippet.thumbnails?.high?.url||i.snippet.thumbnails?.default?.url}));
    return new Response(JSON.stringify({items}),{headers:{"Content-Type":"application/json","Cache-Control":"public, max-age=300"}});
  }catch(e){return new Response(JSON.stringify({items:[],error:e.message}),{headers:{"Content-Type":"application/json"}})}
}
