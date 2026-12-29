import Phaser from 'phaser'
import fragment from './vesper.frag?raw'
import { WorldView } from './world'
import { pixelPass } from './pixel'

class VesperPass extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
  constructor(game: Phaser.Game) {
    super({game, renderTarget: true, fragShader: fragment})
  }
  onPreRender() {
    this.set2f('uResolution',this.renderer.width,this.renderer.height)
  }
}

function resolution(bounds: HTMLElement) {
  const ratio = Math.max(.31, bounds.clientWidth/Math.max(1,bounds.clientHeight))
  // Preserve the encounter width on portrait screens. Extra room above
  // and below the plate is filled by the biome's own distant scenery.
  const width = Math.max(368,Math.min(752,Math.round(406*ratio/2)*2))
  const height = Math.max(238,Math.round(width/ratio/2)*2)
  return { width, height }
}

export function boot(host: HTMLElement, view: WorldView, tick: (dt:number)=>boolean, ready: ()=>void) {
  class Battle extends Phaser.Scene {
    private surface!: Phaser.Textures.CanvasTexture
    private worldLayer!: Phaser.GameObjects.Image
    private raster?: CanvasRenderingContext2D
    private renderOnce = true
    private notify = true
    create() {
      const {width,height} = resolution(host)
      this.surface = this.textures.createCanvas('stage',width,height)!
      this.surface.setFilter(Phaser.Textures.FilterMode.NEAREST)
      this.worldLayer = this.add.image(0,0,'stage').setOrigin(0)
      if (this.renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer) {
        this.renderer.pipelines.addPostPipeline('Vesper',VesperPass)
        this.worldLayer.setPostPipeline('Vesper')
        host.dataset.renderer='webgl'
      } else {
        this.raster=document.createElement('canvas').getContext('2d',{alpha:false,willReadFrequently:true})!
        this.raster.canvas.width=width
        this.raster.canvas.height=height
        host.dataset.renderer='canvas'
      }
      const resize = () => {
        const {width,height} = resolution(host)
        if(this.scale.width===width && this.scale.height===height && this.surface.width===width && this.surface.height===height) return
        this.scale.resize(width,height)
        this.surface.setSize(width,height)
        if(this.raster) { this.raster.canvas.width=width;this.raster.canvas.height=height }
        this.surface.setFilter(Phaser.Textures.FilterMode.NEAREST)
        this.worldLayer.setSizeToFrame()
        this.renderOnce=true
      }
      const observer = new ResizeObserver(resize)
      observer.observe(host)
      this.events.once('destroy',()=>observer.disconnect())
      resize()
    }
    update(_time: number,ms: number) {
      const dt=Math.max(.001,Math.min(.15,ms*.001))
      const animate = tick(dt)
      if (!animate && !this.renderOnce) return
      view.draw(this.raster??this.surface.context,animate?dt:0)
      if(this.raster) {
        const {width,height}=this.raster.canvas
        const data=this.raster.getImageData(0,0,width,height)
        this.surface.context.putImageData(pixelPass(data),0,0)
      } else this.surface.refresh()
      this.renderOnce=false
      if(this.notify) {
        this.notify=false
        requestAnimationFrame(ready)
      }
    }
  }

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent:host,
    ...resolution(host),
    banner:false,
    backgroundColor:'#090817',
    input:{keyboard:false,mouse:false,touch:false,gamepad:false},
    audio:{noAudio:true},
    disableContextMenu:true,
    scale:{mode:Phaser.Scale.NONE,autoCenter:Phaser.Scale.NO_CENTER,autoRound:true},
    fps:{target:60,smoothStep:false},
    render:{pixelArt:true,antialias:false,antialiasGL:false,roundPixels:true,powerPreference:'high-performance'},
    scene:Battle,
  })
}