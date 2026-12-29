import { asset } from './assets'

// Compatibility path for web views without Web Audio. Use independent,
// previously recorded MP3 clips so that a late seek never plays the next cue.
function media(name:string, loop=false) {
  const relative='./audio/'+name+'.mp3'
  const audio=new Audio()
  audio.preload='auto'
  audio.loop=loop
  const src=asset(relative)
  // Older Windows web views may play file: MP3s but reject all blob: media.
  // When opened in the source folder those files are available alongside us.
  if(src.startsWith('blob:') && location.protocol==='file:'){
    audio.addEventListener('error',()=>{
      if(audio.src!==src)return
      const start=!audio.paused
      audio.src='./public/'+relative.slice(2)
      if(start) void audio.play().catch(()=>{})
    },{once:true})
  }
  audio.src=src
  return audio
}

type Loop = {name:string; player:HTMLAudioElement}
export class MediaMixer {
  private score?:Loop
  private field?:Loop
  private clips:HTMLAudioElement[]=[]
  private gain=1
  private paused=false
  private loop(old:Loop|undefined,name:string,level:number){
    if(old?.name!==name) {
      old?.player.pause()
      old={name,player:media(name,true)}
    }
    const a=old.player
    a.volume=Math.max(0,Math.min(1,level))
    if (this.paused || !level) a.pause()
    else if (a.paused) void a.play().catch(()=>{})
    return old
  }
  sync(score:string,ambience:string,scoreLevel:number,fieldLevel:number,effects:number,silent:boolean){
    this.gain=effects
    this.paused=silent
    this.score=this.loop(this.score,score,scoreLevel)
    this.field=this.loop(this.field,ambience,fieldLevel)
    if(silent||!effects) {
      for(const player of this.clips)player.pause()
      this.clips=[]
    }
  }
  play(cue:string,gain:number,biome:number){
    if(this.paused || !this.gain || gain<=0)return
    this.clips=this.clips.filter(q=>!q.ended&&!q.error)
    if(this.clips.length>=8)this.clips.shift()!.pause()
    const name=cue==='step' ? (biome===1?'stepLeaf':biome===4?'stepSnow':'step') :
      cue==='boss'?'boss-'+biome:cue
    const a=media('sfx-'+name)
    this.clips.push(a)
    a.volume=Math.max(0,Math.min(1,gain*this.gain))
    void a.play().catch(()=>{})
  }
}
