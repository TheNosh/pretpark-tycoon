"""Automatische testset voor Pretpark Tycoon.

Gebruik:  python3 test_spel.py [url]
Standaard test hij index.html in dezelfde map. Vereist: pip install playwright && playwright install chromium
Elke test draait in een schone browser (lege opslag). Aan het eind volgt een overzicht.
"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), 'index.html'))
RESULTS = []

def check(group, name, ok, info=''):
    RESULTS.append((group, name, bool(ok), info))

async def page(browser, w=900, h=760):
    ctx = await browser.new_context(viewport={'width': w, 'height': h})
    pg = await ctx.new_page()
    pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    pg.on('console', lambda m: pg.errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(URL)
    await pg.wait_for_timeout(700)
    await pg.evaluate('()=>{speed=0;S.tut=-1;S.money=200000;S.res.done=RES.slice()}')
    return ctx, pg

BASE_PARK = '''()=>{for(const[a,x,y]of[['carousel',12,18],['wheel',15,18],['bumper',18,18],['golf',16,25],['ghost',15,22],
  ['fries',10,19],['drink',11,21],['toilet',13,21],['bin',12,21],['bin',17,21],['bench',9,20],['balloon',16,21],['shop',10,21],['atm',18,21],['fountain',14,19]])place(a,x,y);
  return S.blds.length}'''
RUN = '(n)=>{for(let i=0;i<n;i++)step(.5);return G.length}'

async def t_laden(b):
    for w, h in [(390, 780), (1280, 800)]:
        ctx, pg = await page(b, w, h)
        r = await pg.evaluate('''()=>{const c=document.getElementById('cats'),btn=[...document.querySelectorAll('.ctrl > *')].map(e=>e.getBoundingClientRect());
          return{tabs:c.children.length,tabsFit:c.scrollWidth<=c.clientWidth+1,ctrlFit:btn.every(r=>r.right<=innerWidth&&r.top<100),tools:document.querySelectorAll('#tools button').length}}''')
        check('Laden', f'scherm {w}px: 7 tabbladen passen', r['tabs'] == 7 and r['tabsFit'], r)
        check('Laden', f'scherm {w}px: knoppen bovenin passen', r['ctrlFit'], r)
        check('Laden', f'scherm {w}px: geen fouten', not pg.errs, pg.errs[:2])
        await ctx.close()

async def t_bouwen(b):
    ctx, pg = await page(b)
    n = await pg.evaluate(BASE_PARK)
    check('Bouwen', '15 gebouwen geplaatst', n == 15, n)
    r = await pg.evaluate('''()=>{const m0=S.money;place('carousel',12,18);const dup=S.blds.length;
      tool='path';paint(20,20,true);const path=tile(20,20).p;tool='water';paint(22,22,true);const w=tile(22,22).w;
      const m1=S.money;const c=S.blds.find(b=>b.type==='carousel');demolish(c);return{dup,path,w,refund:S.money-m1,ok:S.blds.filter(b=>b.ok).length}}''')
    check('Bouwen', 'dubbel plaatsen geweigerd', r['dup'] == 15, r)
    check('Bouwen', 'pad en water leggen', r['path'] == 1 and r['w'] == 1, r)
    check('Bouwen', 'slopen geeft de helft terug', r['refund'] == 450, r)
    check('Bouwen', 'gebouwen bereikbaar via pad', r['ok'] >= 12, r)
    check('Bouwen', 'geen fouten', not pg.errs, pg.errs[:2])
    await ctx.close()

async def t_bezoekers(b):
    ctx, pg = await page(b)
    await pg.evaluate(BASE_PARK)
    await pg.evaluate('()=>{hire("clean");hire("clean");hire("mech")}')
    g = await pg.evaluate(RUN, 600)
    r = await pg.evaluate('''()=>({rating,rides:S.blds.filter(b=>T[b.type].kind==='ride').reduce((a,b)=>a+b.count,0),
      kramen:S.blds.filter(b=>T[b.type].kind!=='ride').reduce((a,b)=>a+b.inc,0),items:G.filter(g=>g.item).length,fin:Object.keys(S.fin.cur).length+S.fin.hist.length})''')
    check('Bezoekers', 'bezoekers komen naar het park', g > 80, g)
    check('Bezoekers', 'attracties worden gebruikt', r['rides'] > 200, r)
    check('Bezoekers', 'kramen verkopen', r['kramen'] > 50, r)
    check('Bezoekers', 'souvenirs gekocht', r['items'] > 0, r)
    check('Bezoekers', 'waardering boven 600', r['rating'] > 600, r)
    check('Bezoekers', 'geldoverzicht gevuld', r['fin'] > 3, r)
    check('Bezoekers', 'geen fouten', not pg.errs, pg.errs[:2])
    await ctx.close()

COASTER = '''(pieces)=>{selTool('build');for(const[x,y,m,p]of pieces){BUILD.mode=m;BUILD.piece=p;buildTap(x,y)}const st=coasterStats(BUILD.cells,BUILD.hs,BUILD.pt);buildTap(13,23);const c=S.blds.find(b=>b.cells);return{fail:st.fail,why:st.why,built:!!c,exc:c&&c.st.exc,inv:c&&c.st.inv}}'''
GOOD = [[13,23,0,''],[12,23,0,''],[11,23,1,'lift'],[10,23,1,'lift'],[9,23,1,'lift'],[8,23,1,'lift'],[7,23,1,'lift'],[7,24,-1,''],[7,25,-1,''],[8,25,-1,''],[9,25,-1,''],[10,25,-1,''],[11,25,0,'loop'],[12,25,0,'rem'],[13,25,0,''],[13,24,0,'']]
BAD = [[13,23,0,''],[12,23,0,''],[11,23,1,''],[10,23,1,''],[9,23,1,''],[9,24,-1,''],[9,25,-1,''],[10,25,-1,''],[11,25,0,''],[12,25,0,''],[13,25,0,''],[13,24,0,'']]

async def t_achtbaan(b):
    ctx, pg = await page(b)
    await pg.evaluate(BASE_PARK)
    r = await pg.evaluate(COASTER, BAD)
    check('Achtbaan', 'helling zonder lift wordt afgekeurd', r['fail'] >= 0 and not r['built'], r)
    await pg.evaluate("()=>selTool('look')")
    r = await pg.evaluate(COASTER, GOOD)
    check('Achtbaan', 'baan met lift en looping wordt gebouwd', r['built'] and r['inv'] == 1, r)
    check('Achtbaan', 'spanning berekend', (r['exc'] or 0) >= 30, r)
    r2 = await pg.evaluate('''()=>{const c=S.blds.find(b=>b.cells);openB(c);document.querySelector('[data-act="tr+"]').click();document.querySelector('[data-act="tr+"]').click();document.querySelector('[data-act="col:3"]').click();
      for(let i=0;i<400;i++)step(.5);return{tr:c.trains,cap:c.st.cap,col:c.col,count:c.count,graph:!!document.querySelector('.graph')}}''')
    check('Achtbaan', 'meer treinen en kleur', r2['tr'] == 2 and r2['cap'] == 24 and r2['col'] == 3, r2)
    check('Achtbaan', 'grafiek getoond', r2['graph'], r2)
    check('Achtbaan', 'bezoekers rijden mee', r2['count'] > 20, r2)
    check('Achtbaan', 'geen fouten', not pg.errs, pg.errs[:2])
    await ctx.close()

async def t_personeel(b):
    ctx, pg = await page(b)
    await pg.evaluate(BASE_PARK)
    r = await pg.evaluate('''()=>{const m=S.money;for(const k of['clean','mech','ent','sec'])hire(k);return{cost:m-S.money,n:ST.length}}''')
    check('Personeel', 'vier soorten aannemen', r['n'] == 4 and r['cost'] == 1300, r)
    await pg.evaluate('()=>{fire("sec");fire("clean")}')
    await pg.evaluate(RUN, 200)
    v = await pg.evaluate('()=>{for(let i=0;i<100;i++){G.forEach(g=>{if(g.hap>28)g.hap=26});step(.5)}return S.blds.filter(b=>b.vandal).length+S.tiles.filter(t=>t.lb).length}')
    check('Personeel', 'ontevreden bezoekers vernielen iets', v > 0, v)
    after = await pg.evaluate('()=>{hire("clean");hire("clean");G.forEach(g=>g.hap=90);for(let i=0;i<300;i++)step(.5);return S.blds.filter(b=>b.vandal).length+S.tiles.filter(t=>t.lb).length}')
    check('Personeel', 'schoonmakers maken het weer heel', after < v, (v, after))
    r = await pg.evaluate('''()=>{const c=S.blds.find(b=>b.type==='carousel');c.rel=10;breakdown(c);const was=c.broken;let fixed=-1;for(let i=0;i<300&&fixed<0;i++){step(.5);if(!c.broken)fixed=i}return{was,fixed,rel:Math.round(c.rel)}}''')
    check('Personeel', 'pech en reparatie door monteur', r['was'] and r['fixed'] >= 0 and r['rel'] >= 65, r)
    check('Personeel', 'geen fouten', not pg.errs, pg.errs[:2])
    await ctx.close()

async def t_opslaan(b):
    ctx, pg = await page(b, 390, 780)
    await pg.evaluate(BASE_PARK)
    await pg.evaluate('()=>{S.name="Testpark";save()}')
    await pg.click('#svBtn'); await pg.click('[data-act="sv-new"]'); await pg.click('[data-act="ng-sc:bos"]'); await pg.click('[data-act="ng-go"]')
    r = await pg.evaluate('()=>({sc:S.sc,list:idx().map(m=>m.name)})')
    check('Opslaan', 'nieuw park met scenario', r['sc'] == 'bos' and len(r['list']) == 2, r)
    await pg.click('[data-act="sv-copy"]')
    n = await pg.evaluate('()=>idx().length')
    check('Opslaan', 'kopie opslaan', n == 3, n)
    tid = await pg.evaluate('()=>idx().find(m=>m.name==="Testpark").id')
    await pg.click(f'[data-act="sv-load:{tid}"]')
    r = await pg.evaluate('()=>({name:S.name,blds:S.blds.length})')
    check('Opslaan', 'laden', r['name'] == 'Testpark' and r['blds'] == 15, r)
    cid = await pg.evaluate('()=>idx().find(m=>m.name.includes("kopie")).id')
    await pg.click(f'[data-act="sv-del:{cid}"]'); await pg.click(f'[data-act="sv-delyes:{cid}"]')
    check('Opslaan', 'wissen', await pg.evaluate('()=>idx().length') == 2)
    code = await pg.evaluate('()=>exportCode()')
    await pg.fill('#pcode', code); await pg.click('[data-act="ldcode"]'); await pg.wait_for_timeout(400)
    r = await pg.evaluate('()=>({name:S.name,blds:S.blds.length,n:idx().length})')
    check('Opslaan', 'parkcode inladen als nieuw spel', r['n'] == 3 and r['blds'] == 15 and 'ingeladen' in r['name'], r)
    await pg.reload(); await pg.wait_for_timeout(600)
    check('Opslaan', 'na herladen hetzelfde park', 'ingeladen' in await pg.evaluate('()=>S.name'))
    check('Opslaan', 'geen fouten', not pg.errs, pg.errs[:2])
    await ctx.close()

async def t_scenarios(b):
    ctx, pg = await page(b, 390, 780)
    r = await pg.evaluate('''()=>{const o={};for(const sc of Object.keys(SC)){fresh(sc,'moeilijk',true);rebuild();floodReach();o[sc]={money:S.money,water:S.tiles.filter(t=>t.w).length,trees:S.tiles.filter(t=>t.t).length,goal:goalParts().length,tut:S.tut}}return o}''')
    check("Scenario's", 'vier scenario\'s met eigen start', len(r) == 4 and r['strand']['water'] > 50 and r['bos']['trees'] > 250, r)
    check("Scenario's", 'moeilijk geeft minder startgeld', r['weide']['money'] == 8400, r['weide'])
    r = await pg.evaluate('''()=>{fresh('weide','normaal',true);rebuild();floodReach();initPark();const st=[];
      for(const x of[13,12,11,10])S.tiles[19*28+x].p=1;updTut();st.push(S.tut);place('carousel',12,17);floodReach();updTut();st.push(S.tut);
      place('fries',15,19);place('toilet',16,21);floodReach();updTut();st.push(S.tut);hire('clean');updTut();st.push(S.tut);openPark();closeSheet();updTut();st.push(S.tut);return st}''')
    check("Scenario's", 'uitleg loopt alle stappen door', r == [1, 2, 3, 4, 5], r)
    check("Scenario's", 'geen fouten', not pg.errs, pg.errs[:2])
    await ctx.close()

async def t_seizoen(b):
    ctx, pg = await page(b)
    await pg.evaluate(BASE_PARK)
    await pg.evaluate('()=>{for(const k of["clean","clean","mech","ent","sec"])hire(k);S.res.done=[];S.res.lvl=3}')
    r = await pg.evaluate('''()=>{for(let i=0;i<8*30*15*2+60;i++)step(.5);return{year:S.year,awards:S.awards.length,hist:S.fin.hist.length,res:S.res.done.length,ch:S.ch.length,rain:true}}''')
    check('Seizoen', 'heel seizoen doorlopen', r['year'] == 2 and r['hist'] == 8, r)
    check('Seizoen', 'prijsuitreiking', r['awards'] == 1, r)
    check('Seizoen', 'onderzoek maakt dingen vrij', r['res'] >= 5, r)
    check('Seizoen', 'uitdagingen gehaald', r['ch'] >= 3, r)
    r = await pg.evaluate('''()=>{let ok=true;try{for(const w of['zon','bewolkt','regen'])for(const c of[2,8,13]){S.wx.t=w;S.clock=c;draw()}startShow();for(let i=0;i<60;i++){updFX(.05);draw()}}catch(e){ok=String(e)}return ok}''')
    check('Seizoen', 'tekenen bij weer, nacht en vuurwerk', r is True, r)
    check('Seizoen', 'geen fouten', not pg.errs, pg.errs[:2])
    await ctx.close()

async def t_snelheid(b):
    ctx, pg = await page(b, 1000, 800)
    await pg.evaluate(BASE_PARK)
    await pg.evaluate('()=>{for(let y=2;y<12;y++)for(let x=4;x<24;x++){const t=S.tiles[y*28+x];if(!t.p&&t.b<0)t.t=1}for(let i=0;i<450;i++)spawn()}')
    res = {}
    for lbl, c in [('dag', 5), ('nacht', 14)]:
        res[lbl] = round(await pg.evaluate('(c)=>{S.clock=c;for(let i=0;i<5;i++)draw();const t0=performance.now();for(let i=0;i<60;i++)draw();return(performance.now()-t0)/60}', c), 2)
    check('Snelheid', 'tekenen met 450 bezoekers (ms per beeld)', max(res.values()) < 25, res)
    await ctx.close()

async def main():
    t0 = time.time()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for t in [t_laden, t_bouwen, t_bezoekers, t_achtbaan, t_personeel, t_opslaan, t_scenarios, t_seizoen, t_snelheid]:
            try:
                await t(b)
            except Exception as e:
                check(t.__name__[2:], 'test kon niet afmaken', False, str(e)[:200])
        await b.close()
    ok = sum(1 for r in RESULTS if r[2])
    for g, n, good, info in RESULTS:
        print(('OK   ' if good else 'FOUT ') + f'{g:10} {n}' + ('' if good else f'  -> {json.dumps(info, ensure_ascii=False)[:220]}'))
    print(f'\n{ok} van {len(RESULTS)} geslaagd in {time.time()-t0:.0f} s')
    sys.exit(0 if ok == len(RESULTS) else 1)

asyncio.run(main())
