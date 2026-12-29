// The single-file edition supplies the same bytes as the Vite public tree.
// No global network APIs are intercepted. A resource gets a local URL only
// when it is actually used (most music is loaded one location at a time).
declare global {
  interface Window { __VESPER_FILES__?: Record<string, [string,string]> }
}

const urls = new Map<string,string>()
export function asset(path: string): string {
  if(typeof window==='undefined' || !window.__VESPER_FILES__)return path
  const key=path.replace(/^\.\//,'')
  const known=urls.get(key)
  if(known)return known
  const source=window.__VESPER_FILES__[key]
  if(!source)throw new Error('Missing bundled asset '+key)
  const [type,encoded]=source
  const raw=atob(encoded)
  const data=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i)
  const url=URL.createObjectURL(new Blob([data],{type}))
  urls.set(key,url)
  delete window.__VESPER_FILES__[key]
  return url
}