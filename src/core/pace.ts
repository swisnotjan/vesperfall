import type { Difficulty } from './game'
import { clamp } from './random'

// All quantities here use active game time. Opening a menu or waiting in
// a new room never enters the sample. Spacebar use cannot buy extra time.
export interface Pace {
  rate:number
  groups:number
  letters:number
  elapsed:number
  last:number
  strain:number
}
export function freshPace():Pace {
  return {rate:0,groups:0,letters:0,elapsed:0,last:-1,strain:0}
}

// Measure whole batches, not bursts of two or three keys. A missed key
// affects both the series and the time until a correct one is delivered.
// 72 converts letters/s to CPM with a nominal space per five letters.
export function noteLetter(p:Pace, now:number, goal:number) {
  p.strain=Math.max(0,p.strain-72/goal)
  if(p.last>=0) {
    p.elapsed+=clamp(now-p.last,.045,1.8)
    if(++p.letters>=12) {
      const rate=clamp(72*p.letters/p.elapsed,32,820)
      const gain=!p.groups ? 1 : p.groups<4 ? 1/(p.groups+1) : rate>p.rate ? .23 : .12
      p.rate+=(rate-p.rate)*gain
      p.letters=p.elapsed=0
      p.groups++
    }
  }
  p.last=now
}

export function targetPace(p:Pace,mode:Difficulty,area:number) {
  const minimum=mode==='story' ? 32+2*area : mode==='nightmare' ? 235+10*area : [63,71,84,100,115,130][area]
  const factor=mode==='story'?.54:mode==='nightmare'?.85:.73+area*.018
  return Math.round(Math.max(minimum,p.rate*factor))
}

export function tempo(p:Pace,mode:Difficulty,area:number) {
  const floor=mode==='story'?45:mode==='nightmare'?230:68+area*12
  const rate=Math.max(floor,p.rate||floor)
  const skilled=clamp((rate-180)/310,0,1)
  const base=mode==='story' ? .00397 : mode==='nightmare' ? .00467+skilled*.00019 : .00426+skilled*.00058
  const tempo=clamp(rate*base,.19,mode==='story'?1.55:mode==='nightmare'?3.19:2.85)
  // Reading a new line and correcting one error both fit inside the
  // grace window. A sustained deficit brings the next attacks forward.
  return tempo*(1+clamp((p.strain-2)/4,0,1)*.52)
}
