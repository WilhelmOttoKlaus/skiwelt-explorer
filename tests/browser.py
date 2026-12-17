"""Integration with a disposable Pages subpath, never touches the worktree."""
import json
import os
import shutil
import subprocess
import tempfile
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
key = 'skiwelt-personal-v1'

class QuietHandler(SimpleHTTPRequestHandler):
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def log_message(self, *args):
        pass

def upgrade(browser, url, base, name):
    """Serve the actual old application at the same origin before switching versions."""
    ref = '967c8b391b9d3d394b65ba3556a409917f8d447a'
    release = base.with_name('release')
    base.rename(release)
    base.mkdir()
    stamp = int(subprocess.check_output(['git','show','-s','--format=%ct',ref], cwd=root))
    for path in ('index.html', 'tours.js', 'reference.js', 'icon.svg', 'sw.js', 'manifest.json'):
        (base/path).write_bytes(subprocess.check_output(['git', 'show', ref+':'+path], cwd=root))
        # Give the old files their historical Last-Modified date. Python's HTTP
        # server otherwise sees the newly copied 0.4 files as newer than 1.0.
        os.utime(base/path,(stamp,stamp))
    ctx=browser.new_context(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    page=ctx.new_page()
    page.set_default_timeout(12000)
    page.goto(url)
    page.wait_for_function("() => !!navigator.serviceWorker.controller")
    assert 'skiwelt-v5' in page.evaluate("caches.keys()")
    page.click('nav [data-tab="tour"]')
    page.locator('[data-step]').first.check()
    page.click('nav [data-tab="stats"]')
    original_entries = page.evaluate("pisteCatalog.map(p => p.slice(0,3).join(' '))")
    assert len(original_entries)==42
    page.evaluate("entries=>localStorage.setItem('skiwelt-pistes',JSON.stringify(entries))",original_entries)
    page.reload()
    page.click('nav [data-tab="stats"]')
    page.fill('#piste','Hang ohne Nummer')
    page.press('#piste','Enter')
    old = page.evaluate("JSON.parse(localStorage['skiwelt-pistes'])")
    assert 'Hang ohne Nummer' in old and 'Brixen 1 Kaslach' in old
    shutil.move(base,base.with_name('legacy'))
    release.rename(base)
    page.evaluate("async()=>{const r=await navigator.serviceWorker.ready; await r.update()}")
    page.wait_for_function("async () => (await caches.keys()).includes('skiwelt-app-1.1.0') && !(await caches.keys()).includes('skiwelt-v5')")
    page.wait_for_function("async () => (await navigator.serviceWorker.ready).active.state === 'activated'")
    page.reload()
    page.wait_for_selector('.hero')
    assert page.evaluate("JSON.parse(localStorage['skiwelt-pistes'])")==old
    page.click('nav [data-page="stats"]')
    with page.expect_download() as downloaded:
        page.click('#export')
    path=base.parent/'from-old.json'
    downloaded.value.save_as(path)
    imported=json.loads(path.read_text())
    assert imported['done'] and 'Hang ohne Nummer' in imported['notes']
    assert len([e for e in imported['events'] if e['key'].startswith('legacy:')])==42, imported['notes']
    assert len(imported['local'])==2
    print(name, "existing app 0.4 → 1.1 and cache v5 → 1.1.0 OK")
    ctx.close()
    shutil.rmtree(base.with_name('legacy'))

def current_upgrade(browser,url,base,name):
    """Update an unmodified 1.0 at the current main commit in place."""
    ref='b0c3375abb6d13c6cbc620f1b18a5ae5ca161094'
    release=base.with_name('release')
    base.rename(release)
    base.mkdir()
    paths=subprocess.check_output(['git','ls-tree','-r','--name-only',ref],cwd=root).decode().splitlines()
    for path in paths:
        if path.startswith(('tests/','scripts/','docs/')):continue
        output=base/path
        output.parent.mkdir(exist_ok=True,parents=True)
        output.write_bytes(subprocess.check_output(['git','show',ref+':'+path],cwd=root))
        os.utime(output,(1680000000,1680000000))
    ctx=browser.new_context(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    p=ctx.new_page()
    p.set_default_timeout(12000)
    p.goto(url)
    p.locator('#status').filter(has_text='Offline bereit').wait_for()
    p.reload()
    p.click('nav [data-page="tour"]')
    p.select_option('#day','west')
    p.click('.next [data-step]')
    old=p.evaluate('k=>localStorage.getItem(k)',key)
    assert 'west:L20:1' in old and 'skiwelt-app-1.0.0-open' in p.evaluate('caches.keys()')
    base.rename(base.with_name('previous'))
    release.rename(base)
    p.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update()}")
    p.wait_for_selector('nav [data-page="tracker"]')
    assert old==p.evaluate('k=>localStorage.getItem(k)',key)
    assert 'skiwelt-app-1.1.0' in p.evaluate('caches.keys()')
    p.click('nav [data-page="tour"]')
    p.select_option('#day','west')
    assert p.get_attribute('#leg0 [data-step]','aria-pressed')=='true'
    print(name,'1.0 → 1.1, original storage and Tuesday check retained')
    ctx.close()
    shutil.rmtree(base.with_name('previous'))


def check(browser, url, base, name):
    context = browser.new_context(viewport=dict(width=390, height=844),
                                  is_mobile=True, has_touch=True, accept_downloads=True)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(e.stack))
    requests=[]
    context.on("request", lambda r: requests.append((r.method,r.url)))
    page.on("dialog",lambda dialog:dialog.accept())
    page.set_default_timeout(12000)
    page.goto(url)
    page.wait_for_selector('.hero')
    page.locator('#status').filter(has_text='Offline bereit').wait_for()
    page.evaluate("""() => {
      localStorage.setItem('skiwelt-pistes',JSON.stringify(['Brixen 1 Kaslach','Unbekannter Hang']))
      localStorage.setItem('skiwelt-progress',JSON.stringify({'west-0-Hopfgarten':true}))
    }""")
    page.reload()
    page.wait_for_selector('.hero')
    assert '1 von 178' in page.inner_text('.collection')
    def nav(tab):
        page.click(f'nav [data-page="{tab}"]')
    def saved():
        return page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), (page.url,page.viewport_size)
    for width,height in [(320,568),(375,667),(390,844),(430,932),(844,390),(1280,800)]:
        page.set_viewport_size(dict(width=width,height=height))
        for tab in ['home','tour','map','tracker','list','stats']:
            nav(tab)
            fits()
    page.set_viewport_size(dict(width=390,height=844))
    print(name, "layouts OK")
    nav('tour')
    page.select_option('#day','safari')
    assert 'Stöckl & Siller' in page.inner_text('main')
    page.click('.next [data-step]')
    page.click('.next [data-step]')
    page.click('.next [data-step]')
    assert len(saved()['events'])==4
    page.click('#leg2 [data-step]')
    assert len(saved()['events'])==3
    page.click('#leg2 [data-step]')
    page.click('[data-locate="2"]')
    page.wait_for_selector('#map canvas')
    assert page.input_value('#focus')=='safari:22:1'
    page.click('.leaflet-control-zoom-in')
    page.wait_for_timeout(450)
    page.locator('#map').evaluate('(m)=>m.scrollIntoView({block:"center"})')
    rect=page.locator('#map').bounding_box()
    x,y=rect['x']+160,rect['y']+150
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+55,y+70,steps=6);page.mouse.up()
    page.click('#huts')
    for mode in ('coverage','all','week','day'):
        page.click(f'[data-mode="{mode}"]')
        page.wait_for_selector('#map canvas')
    nav('list')
    page.select_option('#area','Hopfgarten/Itter')
    page.select_option('#diff','rot')
    page.fill('#q','20a')
    assert page.locator('article').count()==1
    page.click('[data-add="P29979896"]')
    page.click('[data-add="P29979896"]')
    assert len(saved()['events'])==6
    page.click('#P29979896 [data-remove]')
    assert len(saved()['events'])==5
    page.select_option('#seen','no')
    assert page.locator('article').count()==0
    page.fill('#q','')
    page.select_option('#area','')
    for k,n in [('L',79),('H',81)]:
        page.click(f'[data-kind="{k}"]')
        assert page.locator('article').count()==n
    nav('stats')
    page.select_option('#scope','safari')
    assert '2 / 178' in page.inner_text('main')
    with page.expect_download() as downloaded:
        page.click('#export')
    backup = base.parent/'backup.json'
    downloaded.value.save_as(backup)
    original=saved()
    assert json.loads(backup.read_text())==original
    assert original['notes']==['Unbekannter Hang']
    page.click('#log summary')
    page.locator('#log [data-remove]').first.click()
    assert len(saved()['events'])==4
    for _ in range(2):
        page.set_input_files('#import',backup)
        page.wait_for_timeout(250)
        assert len(saved()['events'])==5
    page.set_input_files('#import',dict(name='bad.json',mimeType='application/json',buffer=b'{"version":1}'))
    page.wait_for_timeout(250)
    assert len(saved()['events'])==5
    print(name,"map, collection, migration, import/export OK")
    nav('home')
    ops=base/'data/operations.json'
    def publish(closed):
        payload={'updated':'2027-01-03T09:00:00+01:00','source':'https://example.org','days':{'2027-01-05':{'closed':closed}}}
        ops.write_text(json.dumps(payload))
        page.click('#status')
        page.click('#refresh')
        page.wait_for_timeout(700)
    for dataset,row in [('weather',dict(windKmh=16,tempC=-4,visibility='good')),('snow',dict(freshCm=12))]:
        (base/f'data/{dataset}.json').write_text(json.dumps({
            'updated':'2027-01-03T09:00:00+01:00','source':'https://example.org',
            'days':{'2027-01-05':row}}))
    toursfile=base/'data/tours.json'
    payload=json.loads(toursfile.read_text())
    payload['revision']='2027-01-03T09:00:00+01:00'
    payload['days'][1]['start']='08:12'
    toursfile.write_text(json.dumps(payload))
    publish(['L69','P29979896'])
    nav('tour')
    page.select_option('#day','west')
    assert 'Tour ausgesetzt' in page.inner_text('main')
    publish(['L69'])
    nav('tour')
    assert 'Filzboden & Aualm' in page.inner_text('main')
    assert '08:12' in page.inner_text('main')
    assert 'Wind 16 km/h' in page.inner_text('main')
    assert 'Neu 12 cm' in page.inner_text('main')
    publish(['TYPO'])
    assert 'Aktualisierung nicht möglich' in page.inner_text('#alert')
    publish(['L69'])
    # Playwright WebKit emulation blocks even SW responses. Take the origin offline instead.
    if name=='webkit':
        base.rename(base.with_name('offline'))
    else:
        context.set_offline(True)
    response=page.reload()
    assert response.from_service_worker
    page.wait_for_selector('.hero')
    nav('tour')
    assert 'Filzboden & Aualm' in page.inner_text('main')
    page.click('.next [data-step]')
    assert len(saved()['events'])==6
    nav('map')
    page.wait_for_selector('#map canvas')
    assert page.locator('#map img.leaflet-image-layer').evaluate('img=>img.complete && img.naturalWidth>0')
    nav('list')
    assert page.locator('article').count()==178
    page.click('#own summary')
    page.fill('#new-piste [name=name]','Privater Testhang')
    page.fill('#new-piste [name=m]','660')
    page.click('#new-piste button')
    page.click('[data-add^="P-local-"]')
    assert len(saved()['local'])==1 and len(saved()['events'])==7
    assert page.evaluate("!localStorage['skiwelt-data-open-1'].includes('Privater Testhang')")
    nav('stats')
    with page.expect_download() as downloaded:
        page.click('#export')
    backup = base.parent/'private.json'
    downloaded.value.save_as(backup)
    assert json.loads(backup.read_text())==saved()
    page.reload()
    page.wait_for_selector('.hero')
    assert len(saved()['events'])==7
    assert len(saved()['local'])==1
    print(name,"closures and offline restart OK")
    if name=='webkit':
        base.with_name('offline').rename(base)
    else:
        context.set_offline(False)
    sw=base/'sw.js'
    sw.write_text(sw.read_text().replace('skiwelt-app-1.1.0','skiwelt-app-1.1.1'))
    page.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update()}")
    page.wait_for_timeout(2000)
    page.wait_for_selector('.hero')
    caches=page.evaluate("caches.keys()")
    assert 'skiwelt-app-1.1.1' in caches and 'skiwelt-app-1.1.0' not in caches, caches
    assert len(saved()['events'])==7
    assert len(saved()['local'])==1
    assert all(method=='GET' and addr.startswith((url,'blob:','data:')) and 'Privater' not in addr for method,addr in requests),set(requests)
    assert not errors,errors
    print(name,'worker update and preserved progress OK')
    context.close()

with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=tmp))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    for name in os.environ.get('BROWSERS','chromium webkit').split():
        base=Path(tmp)/'skiwelt-explorer'
        shutil.copytree(root,base,ignore=shutil.ignore_patterns('.git','node_modules'))
        opts={}
        if name=='chromium' and shutil.which('chromium'):
            opts['executable_path']=shutil.which('chromium')
        browser=getattr(pw,name).launch(**opts)
        url=f'http://127.0.0.1:{server.server_port}/skiwelt-explorer/'
        if os.environ.get('TRACKING')=='1':
            from tracking import tracking
            tracking(browser,url,base,name)
            browser.close()
            shutil.rmtree(base)
            continue
        if os.environ.get('UPGRADE')=='1':
            upgrade(browser,url,base,name)
            current_upgrade(browser,url,base,name)
        check(browser,url,base,name)
        browser.close()
        shutil.rmtree(base)
    server.shutdown()
