"""Synthetic locations only. A disposable local origin simulates GitHub Pages."""
import json
import os
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1]
MOCK = """
let simulated = Date.UTC(2027,0,5,7,10)
Date.now=()=>simulated
window.tick = ms=>{ simulated+=ms }
window.watches = new Map()
let seq=0
Object.defineProperty(navigator,'geolocation',{value:{
  watchPosition(ok,fail,opts){watches.set(++seq,{ok,fail,opts});return seq},
  clearWatch(n){watches.delete(n)}
}})
window.feed=points=>{
 for(const p of points){
  simulated=p.t
  for(const w of watches.values())w.ok({timestamp:p.t,coords:{
   latitude:p.pos[1],longitude:p.pos[0],altitude:p.z,altitudeAccuracy:5,
   accuracy:p.a,speed:p.s,heading:235}})
 }
}
Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{
 const lock=new EventTarget()
 lock.release=async()=>{lock.dispatchEvent(new Event('release'))}
 return lock
}}})
window.DeviceMotionEvent=class {static async requestPermission(){return 'granted'}}
"""
def traces():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
    import {readFileSync} from 'node:fs'
    import {trace} from './tests/traces.js'
    const d=JSON.parse(readFileSync('data/geo.json'))
    const lift=trace(d.L20[0],undefined,4,620,.255)
    const ski=trace(d.P29979896[0],lift.at(-1).t+600000,9,1135,-.20)
    const part=trace(d.P29979896[0],ski.at(-1).t+120000,9,1135,-.20).slice(0,55)
    // Vary descent speed without changing the route, using synthetic data.
    for(let i=1;i<ski.length;i++){
      const delta=ski[i].t-ski[i-1].t
      ski[i].s=9+2.7*Math.sin(i/6)+.8*Math.sin(i/2)
      ski[i].t=ski[i-1].t+Math.max(1,Math.round((ski[i].t-(ski[i-1].raw??ski[0].t))*9/ski[i].s))
      ski[i].raw=ski[i-1].t+delta
    }
    const offset=ski.at(-1).t+120000-part[0].t
    for(const p of part)p.t+=offset
    ski[84].a=18
    console.log(JSON.stringify({ski,lift,part}))
    """],cwd=root))

def tracking(browser,url,base,name):
    ctx=browser.new_context(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,accept_downloads=True)
    ctx.add_init_script(MOCK)
    p=ctx.new_page()
    p.set_default_timeout(10000)
    p.on('dialog',lambda dialog:dialog.accept())
    errors=[]
    requests=[]
    p.on('pageerror',lambda e: (print('PAGE ERROR',e.stack),errors.append(e.stack)))
    ctx.on('request',lambda r:requests.append((r.method,r.url)))
    nav=lambda tab:p.click('nav [data-page="'+tab+'"]')
    act=lambda key:p.locator('[data-gps="'+key+'"]').first.click()
    def has(selector,text):
        p.locator(selector).filter(has_text=text).first.wait_for(state='attached')
    def snap(file):
        if name=='webkit' and os.environ.get('SCREENSHOTS'):
            p.wait_for_timeout(240)
            p.screenshot(path=str(root/'docs'/(file+'.png')))
    def save(selector,filename):
        with p.expect_download() as downloaded:
            p.locator(selector).first.click()
        path=base.parent/filename
        downloaded.value.save_as(path)
        return path
    def fits():
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),p.viewport_size
    data=traces()
    p.goto(url)
    has('#status','Offline bereit')
    p.reload()
    p.wait_for_selector('.hero')
    assert p.evaluate('watches.size')==0
    nav('map')
    act('locate')
    p.evaluate('watches.values().next().value.fail({code:1})')
    has('#gpsFix','verweigert')
    act('locate')
    p.evaluate('feed',[data['lift'][0]])
    has('#gpsFix','620 m')
    assert p.locator('.gpsPoint i').count()==1
    act('follow')
    assert p.get_attribute('[data-gps="follow"]','aria-pressed')=='true'
    p.locator('#map').evaluate('(m)=>m.scrollIntoView({block:"center"})')
    rect=p.locator('#map').bounding_box()
    x,y=rect['x']+165,rect['y']+155
    p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+55,y+70,steps=6);p.mouse.up()
    assert p.get_attribute('[data-gps="follow"]','aria-pressed')=='false'
    act('offset')
    p.evaluate('feed',[dict(data['lift'][k],pos=[12.14,47.51]) for k in (1,3,5)])
    has('#gpsOffset','200 m')
    p.evaluate('feed',[dict(data['lift'][6],a=105)])
    has('#gpsFix','ungenau')
    act('off')
    assert p.evaluate('watches.size')==0
    print(name,'location denied, live, heading, follow, drag, accuracy OK')
    nav('tracker')
    p.select_option('#day','night')
    has('[data-gps="start"]','Nachtskifahren')
    act('start')
    p.evaluate('watches.values().next().value.fail({code:1})')
    has('#gpsState','Unterbrochen')
    act('resume')
    p.evaluate('feed',[data['lift'][0]])
    p.evaluate('''() => {
        Object.defineProperty(document,'hidden',{value:true,configurable:true})
        document.dispatchEvent(new Event('visibilitychange'))
    }''')
    assert p.evaluate('watches.size')==0
    p.evaluate('''() => {
        tick(40000)
        delete document.hidden
        document.dispatchEvent(new Event('visibilitychange'))
    }''')
    has('#gpsState','Unterbrochen')
    assert p.evaluate('watches.size')==1
    p.evaluate('feed',[data['lift'][16]])
    has('#gpsState','aktiv')
    act('pause')
    has('#gpsState','Pausiert')
    assert p.evaluate('watches.size')==0
    act('finish')
    act('erase')
    p.wait_for_selector('[data-gps="erase"]',state='detached')
    p.select_option('#day','west')
    if name=='webkit':
        ctx.add_init_script("Object.defineProperty(navigator,'onLine',{value:false,configurable:true})")
        base.rename(base.with_name('offline'))
    else:
        ctx.set_offline(True)
    p.reload()
    p.wait_for_selector('.hero')
    nav('tracker')
    act('start')
    act('wake')
    has('#gpsSensors','bleibt wach')
    act('wake')
    p.evaluate("() => {DeviceMotionEvent.requestPermission=async()=> 'denied'}")
    act('motion')
    has('#toast','abgelehnt')
    p.evaluate("() => {DeviceMotionEvent.requestPermission=async()=> 'granted'}")
    act('motion')
    has('[data-gps="motion"]','an')
    p.evaluate('feed',data['lift'])
    has('#gpsFix','±5 m')
    p.wait_for_timeout(950)
    p.reload()
    nav('tracker')
    has('#gpsState','Unterbrochen')
    assert p.evaluate('watches.size')==0
    p.evaluate('tick(600000)')
    act('resume')
    p.evaluate('feed',data['ski'][:85])
    nav('map')
    act('locate')
    has('#gpsFix','±18 m')
    fits()
    p.locator('.gpsMap').evaluate('(m)=>m.scrollIntoView()')
    snap('gps-map')
    for _ in range(2):
        p.click('.leaflet-control-zoom-in')
        p.wait_for_timeout(350)
    snap('gps-accuracy')
    nav('tracker')
    p.evaluate('feed',data['ski'][85:])
    act('pause')
    p.evaluate('tick(120000)')
    act('resume')
    p.evaluate('feed',data['part'])
    has('#gpsState','aktiv')
    fits()
    snap('gps-live')
    act('finish')
    has('#gpsState','Beendet')
    has('#gpsResults','Talabfahrt Hopfgarten')
    assert p.locator('.gpsChart').count()==2
    for width,height in [(320,568),(375,667),(430,932),(844,390),(390,844)]:
        p.set_viewport_size(dict(width=width,height=height))
        fits()
    p.locator('.gpsSummary').evaluate('(el)=>el.scrollIntoView()')
    snap('gps-day')
    p.locator('#gpsResults section[id^=track]').first.evaluate('(el)=>el.scrollIntoView()')
    snap('gps-profile')
    backup=save('[data-gps=backup]','records.json')
    gpx=save('[data-gps^="gpx/"]','records.gpx')
    saved=json.loads(backup.read_text())['records'][0]
    assert saved['stats']['ids']=={'L20':1,'P29979896':1},saved['stats']
    assert saved['stats']['gaps']>=600 and saved['stats']['pauses']>=119,saved['stats']
    assert gpx.read_text().count('<trkseg>')==3
    assert len(saved['points'])==sum(map(len,data.values()))
    print(name,'night, wake, motion, offline recovery, GPS statistics, downloads OK')
    nav('stats')
    has('main','1 / 178')
    p.click('#log summary')
    has('#log','GPS')
    nav('tracker')
    p.locator('details[id^=review] summary').first.click()
    p.locator('details[id^=review] [data-gps^="accept/"]').first.click()
    has('details[id^=review] summary','0 Vorschläge')
    p.locator('details[id^=segments] summary').first.click()
    p.locator('details[id^=segments] [data-gps^="edit/"]').first.click()
    p.select_option('.editor select','other')
    p.click('.editor button')
    has('details[id^=segments]','Manuell korrigiert')
    p.locator('[data-gps^="delete/"]').first.click()
    has('main','Noch keine GPS-Spur')
    p.set_input_files('#gpsImport',gpx)
    has('#gpsResults','Talabfahrt Hopfgarten')
    p.set_input_files('#gpsImport',gpx)
    has('#toast','Überschneidung')
    assert p.locator('#gpsResults .gpsChart').count()==2
    p.set_input_files('#gpsImport',dict(name='unsafe.gpx',mimeType='application/gpx+xml',buffer=b'<!DOCTYPE gpx><gpx/>'))
    has('#toast','Import fehlgeschlagen')
    act('erase')
    has('main','Noch keine GPS-Spur')
    p.set_input_files('#gpsImport',backup)
    has('#gpsResults','Talabfahrt Hopfgarten')
    act('scope/all')
    has('.gpsSummary','1 Aufzeichnung')
    if name=='webkit':
        base.with_name('offline').rename(base)
    else:
        ctx.set_offline(False)
    sw=base/'sw.js'
    sw.write_text(sw.read_text().replace('skiwelt-app-1.1.0','skiwelt-app-1.1.2'))
    p.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update()}")
    p.wait_for_selector('.hero')
    nav('tracker')
    has('#gpsResults','Talabfahrt Hopfgarten')
    assert 'skiwelt-app-1.1.2' in p.evaluate("caches.keys()")
    act('erase')
    has('main','Noch keine GPS-Spur')
    nav('stats')
    has('main','0 / 178')
    assert all(method=='GET' and addr.startswith((url,'blob:','data:')) and '47.44' not in addr and '12.16' not in addr for method,addr in requests),set(requests)
    ctx.add_init_script("Object.defineProperty(window,'indexedDB',{value:undefined})")
    p.reload()
    p.wait_for_selector('.hero')
    nav('tracker')
    has('main','deaktiviert')
    nav('tour')
    p.wait_for_selector('.next')
    assert not errors,errors
    print(name,'collector, edit, GPX, JSON, duplicates, cache version, deletion and request checks OK')
    ctx.close()
