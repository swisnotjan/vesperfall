// Ordered palette pass for browsers using Canvas 2D. Tables avoid a series
// of floating-point colour operations per channel on software renderers.
const threshold = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
function palette(steps:number) {
  const values = new Uint8ClampedArray(16*256)
  for (let i=0;i<16;i++){
    const d = (threshold[i]-7.5)*.62/16
    for(let n=0;n<256;n++) values[(i<<8)+n] = Math.floor(n*steps/255 + .5 + d)*255/steps
  }
  return values
}
const red = palette(46), green = palette(50), blue = palette(48)
export function pixelPass(frame:ImageData) {
  const {width:w, height:h, data:rgba}=frame
  let i=0
  for(let y=0;y<h;y++) {
    const row=(y&3)<<10
    for(let x=0;x<w;x++){
      const n=row+((x&3)<<8)
      rgba[i]=red[n+rgba[i]]
      rgba[i+1]=green[n+rgba[i+1]]
      rgba[i+2]=blue[n+rgba[i+2]]
      i+=4
    }
  }
  return frame
}
