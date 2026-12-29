import '@fontsource/tiny5/latin-400.css'
import '@fontsource/pixelify-sans/latin-400.css'
import '@fontsource/pixelify-sans/cyrillic-400.css'
import './ui/base.css'
import './ui/panels.css'
import './ui/responsive.css'
import './ui/campaign.css'
import { loadGame,saveGame,encodeSave,parseSave,MAX_SAVE_BYTES } from './core/save'
import { clamp } from './core/random'
import { normalizeKey } from './core/script'
import { sound } from './sound'
import { loadImages } from './view/draw'
import { boot } from './view/engine'
import { WorldView } from './view/world'
import { $, Hud, isTouch } from './ui/hud'
import { Overlay, type Pane } from './ui/overlays'
import { ui } from './ui/strings'
import { verses } from './verses'

const game=loadGame()
const opt=game.options
const host=$('world')
const keyboard=$<HTMLInputElement>('touchkeys')
sound.preload()

async function start(){
  const [images]=await Promise.all([
    loadImages(),
    document.fonts.load('32px Pixellari'),
    document.fonts.load('20px Tiny5'),
  ])
  const view=new WorldView(images,game,()=>sound.play('step'))
  const stage=$('game')
  view.theatre.onChange=active=>{
    stage.classList.toggle('changing',active)
    if(active)sound.play('curtain')
  }
  const hud=new Hud(game)
  const menu=new Overlay(game)
  const picker=$<HTMLInputElement>('saveFile')
  picker.addEventListener('change',async()=>{
    const file=picker.files?.[0]
    picker.value=''
    if(!file || menu.pane!=='files') return
    const current=$('fileStatus')
    const raw=file.size<=MAX_SAVE_BYTES ? await file.text().catch(()=>'') : ''
    if(!current.isConnected) return
    const incoming=parseSave(raw)
    if(!incoming) {current.textContent=menu.s.badFile;return}
    menu.incoming=incoming
    menu.go('restore')
  })
  let started=false
  let storedAt=0
  let drawn=0
  let lastStage=game.r.stage
  let phase=game.r.phase
  let revision=-1
  let typing=false
  let previousState=''
  const save=(backup=false)=>{
    if(!saveGame(game,backup))$('warn').hidden=false
    storedAt=performance.now()
    revision=game.dirty
  }
  const applyOptions=()=>{
    sound.volume(opt.music,opt.effects)
    sound.mute(opt.muted)
    document.body.classList.toggle('reduce',opt.reduced)
    keyboard.lang=opt.lang
    keyboard.setAttribute('aria-label',ui[opt.lang].type)
    const skip=opt.lang==='ru'?'Пропустить · Пробел':'Skip · Space'
    $('curtainSkip').setAttribute('aria-label',skip)
    $('curtainSkip').title=skip
  }
  applyOptions()
  if(game.r.phase==='fight')menu.go('pause')
  else menu.auto()
  sound.pause(menu.active && !menu.mandatory)
  const actions=(act:string)=>{
    if(!act || !started)return
    sound.unlock()
    view.theatre.skip()
    if(act==='skip'){if(!menu.active)game.skip();return}
    const oldPane=menu.pane
    const focused=document.activeElement as HTMLElement
    if (focused && focused!==keyboard && !focused.matches('input[type="range"]')) focused.blur()
    const toggles=['muted','reduced','strict','numbers'] as const
    switch(act){
      case 'lang':game.language(opt.lang==='ru'?'en':'ru');applyOptions();menu.render();hud.update(true);break
      case 'sound':opt.muted=!opt.muted;applyOptions();break
      case 'files':menu.go('files');break
      case 'letters':menu.go('letters');break
      case 'leaf-left':case 'leaf-right':menu.turnLetter(act==='leaf-left'?-1:1);break
      case 'download': {
        const a=document.createElement('a')
        a.download='Vesperfall-'+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.json'
        a.href=URL.createObjectURL(new Blob([encodeSave(game)],{type:'application/json'}))
        document.body.append(a)
        a.click()
        a.remove()
        setTimeout(()=>URL.revokeObjectURL(a.href),30000)
        return
      }
      case 'upload':picker.click();return
      case 'apply-save': {
        if(menu.pane!=='restore'||!menu.incoming) return
        game.restore(menu.incoming)
        applyOptions()
        menu.go('pause')
        break
      }
      case 'pause':case 'settings':case 'bag':case 'archive':case 'voices':case 'forge':case 'help':case 'again':menu.go(act as Pane);break
      case 'back':menu.back();break
      case 'resume':menu.go(menu.result);break
      case 'retry':game.retry();menu.go('');break
      case 'assist':game.difficulty('story');game.retry();menu.go('');break
      case 'begin':game.restart(menu.nextChapter);menu.go('');break
      case 'refund':if(menu.pane==='forge' && game.refund())menu.render();break
      case 'mode': {
        const modes=['story','normal','nightmare'] as const
        game.difficulty(modes[(modes.indexOf(opt.difficulty)+1)%3])
        menu.render()
        break
      }
      default: {
        const n=Number(act.split('-')[1])
        if (act.startsWith('loot-') && !menu.waiting && menu.pane==='loot') {
          game.choose(n)
          menu.go('')
        } else if (act.startsWith('chapter-') && n>=0 && n<=game.legacy.opened) {
          menu.nextChapter=n
          if(menu.result==='victory'||menu.result==='fallen'||!game.r.stats.chars){
            game.restart(n);menu.go('')
          }else menu.go('confirm')
        } else if (act.startsWith('read-')) {
          menu.record(n)
        } else if (act.startsWith('tune-')) {
          const choice = act==='tune-auto' ? (game.legacy.hymn<0 ? game.voice : -1) : n
          if(game.tune(choice))menu.back()
        } else if (act.startsWith('buy-')) {
          if(game.upgrade(n))menu.render()
        } else if (act.startsWith('toggle-')) {
          const key=toggles.find(v=>'toggle-'+v===act)
          if (key) {opt[key]=!opt[key];applyOptions();menu.render()}
        }
      }
    }
    const showMenu=menu.active&&!menu.mandatory
    if(showMenu) {
      sound.play('open')
      sound.pause(true)
    }else {
      sound.pause(false)
      if(oldPane&&!menu.active) sound.play('close')
      else if(!act.startsWith('loot-'))sound.play('select')
    }
    if(!menu.active && isTouch() && typing && !document.hidden) keyboard.focus({preventScroll:true})
    game.dirty++
    hud.update(true)
    save(true)
  }

  window.addEventListener('keydown',e=>{
    if(!started || e.isComposing || e.ctrlKey || e.metaKey || e.altKey)return
    if(!e.repeat)sound.unlock()
    if(!menu.active && game.canSkip && (e.key===' ' || e.key==='Enter')) {
      e.preventDefault()
      if(!e.repeat)game.skip()
      return
    }
    if(!menu.active && view.theatre.active){
      if(!['Escape','Enter','Tab','F2','4'].includes(e.key) && !normalizeKey(e.key,opt.lang))return
      e.preventDefault()
      if(e.repeat)return
      view.theatre.skip()
      if(['Escape','Enter',' '].includes(e.key))return
    }
    if(menu.active) {
      const act=e.repeat && !e.key.startsWith('Arrow')?'':menu.key(e)
      if(act!=='native')e.preventDefault()
      if(act && act!=='native')actions(act)
      return
    }
    if(e.key==='4'||e.key==='F2'){
      e.preventDefault()
      if(!e.repeat)actions(e.key==='4'?'forge':'letters')
      return
    }
    if(e.key==='Escape'||e.key==='Tab') {
      e.preventDefault()
      if(!e.repeat)actions(e.key==='Escape'?'pause':'bag')
      return
    }
    if(e.key.length!==1)return
    e.preventDefault()
    if(e.repeat)return
    game.type(e.key)
    hud.update()
  })
  // Software keyboards that only emit "Unidentified" use beforeinput.
  // Auto-correction, composition and paste never advance whole words.
  keyboard.addEventListener('beforeinput',e=>{
    e.preventDefault()
    if(menu.active||!started)return
    if(e.inputType==='insertText'&&e.data?.length===1) {
      sound.unlock()
      view.theatre.skip()
      game.type(e.data)
      hud.update()
    }
  })
  keyboard.addEventListener('input',()=>{
    if(!menu.active&&keyboard.value.length===1){view.theatre.skip();game.type(keyboard.value);hud.update()}
    keyboard.value=''
  })
  // WebKit can suppress a tap on a canvas if the only listener is on
  // document. Keep the gesture on the game so it can also open the keyboard.
  stage.addEventListener('click',e=>{
    const node=e.target as HTMLElement
    const act=node.closest<HTMLElement>('[data-action]')?.dataset.action
    if(act){actions(act);return}
    if(!menu.active && started) {
      sound.unlock()
      view.theatre.skip()
      if(game.skip())return
      if(isTouch()) {typing=true;keyboard.focus({preventScroll:true});hud.update(true)}
    }
  })
  document.addEventListener('input',e=>{
    const input=e.target as HTMLInputElement
    const key=input.dataset.setting
    if(key!=='music'&&key!=='effects'&&key!=='scale')return
    opt[key]=Number(input.value)
    const out=input.nextElementSibling
    if(out)out.textContent=Math.round(opt[key]*100)+'%'
    applyOptions()
    hud.update(true)
    save()
  })
  const loseFocus=()=>{
    if(!started)return
    if(game.r.phase==='fight'&&!menu.active){menu.go('pause');sound.pause(true)}
    save()
  }
  window.addEventListener('blur',loseFocus)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()})
  window.addEventListener('pagehide',()=>save())
  // Some mobile browsers let the software keyboard cover the layout
  // viewport. Keep the active letter within the visible part of the window.
  const adaptViewport=()=>{
    const vp=window.visualViewport
    const box=$('game')
    const typingWindow=vp && isTouch() && vp.scale===1 && vp.height<innerHeight-60
    box.classList.toggle('keyboard-open',!!typingWindow)
    if(vp && typingWindow){
      box.style.height=Math.round(vp.height)+'px'
      box.style.top=Math.round(vp.offsetTop)+'px'
    }else{
      box.style.removeProperty('height')
      box.style.removeProperty('top')
    }
    hud.resize()
  }
  window.addEventListener('resize',adaptViewport)
  window.visualViewport?.addEventListener('resize',adaptViewport)
  window.visualViewport?.addEventListener('scroll',adaptViewport)
  host.addEventListener('webglcontextlost',loseFocus,true)

  const engine=boot(host,view,(dt:number)=>{
    const wasOpen=menu.active
    if(started && !menu.active)game.update(dt)
    stage.classList.toggle('cutscene',game.canSkip)
    const coda = game.coda ? (game.finale && game.book.lastLine(game.r.text) ? 2 : 1) : 0
    sound.scene(game.biome,game.livingBoss && game.r.phase==='fight',coda)
    const events=game.drain()
    for(const ev of events) {
      const pan=clamp((ev.x-view.cameraX)/350,-.87,.87)
      sound.event(ev,pan)
      view.event(ev)
      hud.event(ev)
    }
    menu.auto()
    const changed = phase!==game.r.phase || game.r.stage!==lastStage
    const overlayChanged=previousState!==menu.pane
    previousState=menu.pane
    if(changed) {
      phase=game.r.phase
      lastStage=game.r.stage
      save(true)
    } else if (game.r.phase==='fight' && !wasOpen && performance.now()-storedAt>1500) save()
    else if(revision!==game.dirty && performance.now()-storedAt>3000)save()
    if(!menu.active || changed || events.length) hud.update()
    drawn++
    return !wasOpen || changed || overlayChanged || drawn<3 || events.length>0
  },()=>{
    started=true
    $('loading').classList.add('off')
    $('game').dataset.ready='true'
    hud.update(true)
  })

  // Instrumentation is stripped from the production build.
  if(import.meta.env.DEV && new URLSearchParams(location.search).has('test')){
    Object.assign(window,{ lab:{game,menu,hud,view,engine,actions,save,verses,drawn:()=>drawn} })
  }
}
start().catch(error=>{
  console.error(error)
  const loader=$('loading')
  loader.classList.add('error')
  loader.textContent=ui[opt.lang].saveError
})
