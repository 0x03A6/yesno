// Run from the repository root with Node, Playwright and Chrome installed.
// node tests/browser.cjs   (or set BROWSER_CHANNEL=msedge)
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true})
 try{
   const page=await browser.newPage({viewport:{width:1350,height:850}})
   page.setDefaultTimeout(10000)
   const errors=[],requests=[]
   page.on('request',r=>requests.push(r.url()))
   page.on('pageerror',e=>errors.push(e.message))
   const file=pathToFileURL(path.resolve(__dirname,'..','index.html')).href
   await page.goto(file)
   await page.waitForFunction(()=>ok)
   assert.equal(await page.locator('#manual details[open]').count(),0)
   assert.equal(await page.locator('.heading[aria-expanded=false]').count(),2)
   assert.match(await page.locator('#pos').innerText(),/行 1 列 1/)
   for(const id of ['basicList','examplesList']){
     const heading=page.locator('#'+id+' .heading')
     await heading.click()
     assert.equal(await page.locator('#'+id+' article[hidden]').count(),0)
     await heading.click()
   }
   const results=await page.evaluate(()=>{
     const check=(v,m)=>{if(!v)throw Error(m)}
     const node=s=>graph(compile(s))
     check(new Set(emojiCatalog.map(item=>item.glyph)).size===300,'emoji catalog')
     for(const glyph of [...emojiCatalog.map(item=>item.glyph),'👩🏽‍💻','👨‍👩‍👧‍👦','🇨🇳','🏳️‍🌈','1️⃣','*️⃣','#️⃣','❤']){
       const pair=node(glyph+' + '+glyph+' # after')
       check(pair.children[0]===pair.children[1]&&pair.children[0].children.length===0,glyph)
       const line=glyph+' + missing'
       try{node(line);throw Error('no error')}catch(e){
         check(e.column===5&&e.offset===glyph.length+3,'position '+glyph)
       }
     }
     node('sum(0, 7, i => rotate(move(🔥, 2, 0), i*pi/4))')
     node('if(2*3 == 6, #️⃣, 1️⃣)')
     check(!('qq' in api())&&!('extra' in api()),'legacy assets')
     const conditions=[
       '-2^2 == -4','2^3^2 == 512','-1 % 5 == 4','1 + 2*3 == 7',
       'sum(1, 10, i => i^2) == 385','sum(-2, 2)(i => i) == 0',
       'iterate(x => x*2, 10, 1) == 1024','repeat(id,0,7) == 7',
       'true || 1/0 > 0','!(false && missing)','if(true, 1, 1/0)==1',
       'const(4)(0)==4','sqrt(9)+floor(.4)+ceil(.5)==4','round(.6)==1',
       'clamp(5,0,1)==1','atan2(0,1)==0','ln(exp(1))==1',
       'min(2,3)==2 && max(2,3)==3','(3 |> abs) == 3'
     ]
     for(const x of conditions)node('if('+x+', yes, 1/0)')
     for(const script of ['sum(1,0,id)','sum(0,256,id)','sum(0,1,i=>if(i==0,1,no))',
       'if(0, yes, no)','yes + 1','yes | y','qq(478)','qq(14)','🔥🔥','🍉 + 2','extra(42)','warp(yes, 2)',
       'if(yes==no, no, yes)','iterate(y, 257, no)','1/0','yes; no)']){
       let failed=false
       try{node(script)}catch{failed=true}
       check(failed,'accepted '+script)
     }
     let located=false
     try{node('a = overlay(\n  yes, # ;\n  missing\n)')}catch(e){located=e.sourceLine===3&&e.column===3}
     check(located,'error location')
     const shared=node('f(x)=x + mirror(x)\na = f(no)\na + a + yes')
     check(shared.children.length===3&&shared.children[0]===shared.children[1],'DAG sharing')
     check(node('sum(0,63,i => rotate(yes,i))').children.length===64,'flat sum')
     const paintTest=document.createElement('canvas');paintTest.width=paintTest.height=120
     function pixels(s,t=.35){
       const scene=node(s)
       render(paintTest,scene,[-3,-3,3,3],t,'',0)
       return paintTest.toDataURL()
     }
     for(const [a,b] of [
       ['y(㊗️)','combine(yface,yhand,yring(㊗️))'],['🔥 |> mirror','mirror(🔥)'],['invert(yes)','halfturn(yes)'],
       ['orbit(yes, pi)','rotate(yes, pi)'],['repeat(y, 2, no)','iterate(y, 2, no)'],
       ['yes + no |> mirror','mirror(overlay(yes,no))'],
       ['warp(yes, t => 2*t)','speed(yes, 2)'],
       ['sum(1,3,i=>move(yes,i,0))','overlay(move(yes,1,0),move(yes,2,0),move(yes,3,0))'],
       ['f(x) =\n  x\n  |> mirror\n  |> y\nf(yes)','y(mirror(yes))'],
       ['a = yes; f(x) = a; a = no; f(1)','yes']
     ])check(pixels(a)===pixels(b),a)
     const blank=document.createElement('canvas')
     blank.width=blank.height=120
     for(const glyph of commonEmoji)check(pixels(glyph)!==blank.toDataURL(),glyph)
     check(pixels('spin(🔥, 2)',0)!==pixels('spin(🔥, 2)',.5),'rotation')
     for(const s of Object.values(samples))node(s.replaceAll('iterate(','repeat('))
     for(const card of cards){
       buildThumb(card)
       check(card.canvas.getContext('2d').getImageData(0,0,240,240).data.some(x=>x>0),card.script)
     }
     return {conditions:conditions.length,cards:cards.length}
   })
   console.log('DSL, aliases, pixels and gallery',results)
   const edit=page.locator('#src')
   const titles=await page.locator('#templates h3').allTextContents()
   assert.equal(titles[1],'开会之前只有一个人')
   assert.equal(titles[3],'造轮子大手子，nb')
   assert.equal(titles[5],'褒贬不一')
   assert.equal(await page.locator('#templates [data-community] small').innerText(),'B 站 @盆B新的病毒')
   await page.locator('#templates [data-community] .thumb').click()
   await page.waitForFunction(()=>ok&&src.value===community)
   await page.evaluate(()=>{src.scrollTop=src.scrollHeight;src.scrollLeft=src.scrollWidth})
   await page.waitForTimeout(160)
   const delta=await page.evaluate(()=>{
     const top=el=>el.getBoundingClientRect().top
     return top($('lines').lastChild)-(top(src)+14+25*(lineCount-1)-src.scrollTop)
   })
   assert(Math.abs(delta)<1,'bottom line offset '+delta)
   await page.locator('#undo').click()
   await page.locator('#redo').click()
   assert(await page.evaluate(()=>src.value===community))
   await edit.fill('')
   await edit.pressSequentially('rota')
   const picker=page.locator('#emojiPicker'),grid=page.locator('#emojiGrid')
   assert(await picker.isHidden())
   await edit.press('Tab')
   assert.equal(await edit.inputValue(),'rota  ')
   await edit.fill('yes\nno');await edit.press('Control+a')
   await edit.press('Tab');assert.equal(await edit.inputValue(),'  yes\n  no')
   await edit.press('Shift+Tab');assert.equal(await edit.inputValue(),'yes\nno')
   await edit.fill('');await edit.pressSequentially('(');await edit.press('Enter')
   assert.equal(await edit.inputValue(),'(\n  \n)')
   await edit.fill('yes |> r');await edit.press('o');await edit.press('Tab')
   assert.equal(await edit.inputValue(),'yes |> ro  ')
   await edit.fill('foo = mirror\nf');await edit.press('o');await edit.press('Tab')
   assert.equal(await edit.inputValue(),'foo = mirror\nfo  ')
   await edit.fill('# note:fire')
   assert(await picker.isHidden())
   await edit.fill('y()');await edit.press('ArrowLeft');await edit.pressSequentially(':')
   assert.equal(await grid.locator('button').count(),300)
   await edit.press('ArrowRight')
   assert.equal(await grid.locator('[aria-selected=true]').innerText(),'㊙️')
   await edit.press('ArrowDown');await edit.press('ArrowUp')
   assert.equal(await grid.locator('[aria-selected=true]').innerText(),'㊙️')
   await edit.pressSequentially('laugh')
   await page.waitForTimeout(200)
   assert(await page.evaluate(()=>!lastError))
   await edit.press('Enter')
   assert.equal(await edit.inputValue(),'y(😂)')
   await edit.press('Control+z');assert.equal(await edit.inputValue(),'y()')
   await edit.press('Control+Shift+z');assert.equal(await edit.inputValue(),'y(😂)')
   await edit.fill('n(：笑');await edit.press('Tab')
   assert.equal(await edit.inputValue(),'n(😂')
   await edit.fill(':notfound')
   assert(await page.locator('#emojiEmpty').isVisible())
   await edit.press('Escape')
   assert(await picker.isHidden());assert.equal(await edit.inputValue(),':notfound')
   await edit.fill(':fire');await edit.press('Escape')
   assert.equal(await edit.inputValue(),':fire')
   await edit.fill('yes + :')
   await edit.dispatchEvent('compositionstart')
   await edit.dispatchEvent('keydown',{key:'Enter',isComposing:true})
   assert.equal(await edit.inputValue(),'yes + :')
   await page.keyboard.insertText('祝')
   await edit.dispatchEvent('compositionend',{data:'祝'})
   await edit.press('Enter')
   assert.equal(await edit.inputValue(),'yes + ㊗️')
   await edit.fill('move(yes, 2, 1)')
   await edit.evaluate(el=>el.setSelectionRange(5,8))
   await page.locator('#pickEmoji').click()
   await page.locator('#emojiSearch').fill('火')
   await grid.locator('button').first().click()
   assert.equal(await edit.inputValue(),'move(🔥, 2, 1)')
   await edit.press('Control+z')
   assert.equal(await edit.inputValue(),'move(yes, 2, 1)')
   await page.locator('#pickEmoji').click()
   await page.locator('#emojiSearch').fill('dog')
   await page.locator('#emojiSearch').press('Escape')
   assert.equal(await edit.inputValue(),'move(yes, 2, 1)')
   assert(await picker.isHidden())
   console.log('Emoji keyboard, search, selection, undo and IME events OK')
   await edit.fill('y(yes)')
   await edit.evaluate(el=>el.setSelectionRange(2,5))
   await page.locator('#find').fill('㊗️')
   assert.equal(await page.locator('.emoji-list button:visible').count(),48)
   await page.locator('.emoji-list button').first().click()
   assert.equal(await edit.inputValue(),'y(㊗️)')
   await page.locator('#undo').click()
   assert.equal(await edit.inputValue(),'y(yes)')
   await page.locator('#find').fill('')
   await edit.fill('👩🏽‍💻 + 🍉')
   await page.waitForFunction(()=>$('pos').textContent==='行 1 列 6')
   await edit.fill('🔥 👩🏽‍💻')
   await page.waitForFunction(()=>lastError?.column===3)
   await page.locator('#goto').click()
   assert.equal(await edit.evaluate(el=>el.value.slice(el.selectionStart,el.selectionEnd)),'👩🏽‍💻')
   await edit.fill('spin(y(㊗️), 1)')
   await page.waitForFunction(()=>ok)
   await page.locator('#lang').click()
   assert.equal(await page.locator('#manual .legacy').count(),3)
   await page.locator('#find').fill('orbit')
   assert.equal(await page.locator('#manual .entry:visible').count(),1)
   await page.locator('#find').fill('')
   for(const width of [320,390,760,768,1024,1100,1400]){
     await page.setViewportSize({width,height:820})
     await page.waitForFunction(()=>['templates','basics'].every(id=>{
       const host=$(id),row=[...host.children].filter(el=>!el.hidden)
       return row.length===getComputedStyle(host).gridTemplateColumns.split(' ').length&&
         (id!=='templates'||row.at(-1).hasAttribute('data-community'))
     }))
     await page.locator('#pickEmoji').click()
     assert(await page.evaluate(()=>{
       const panel=$('emojiPicker').getBoundingClientRect(),area=one('.code').getBoundingClientRect()
       return panel.left>=area.left&&panel.top>=area.top&&panel.right<=area.right&&panel.bottom<=area.bottom
     }),'picker overflow at '+width)
     await page.locator('#emojiSearch').press('Escape')
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width)
   }
   console.log('Editor, scroll, undo, manual, mobile OK')
   await page.locator('#find').fill('repeat')
   assert.equal(await page.locator('#manual .legacy:visible').count(),1)
   await page.locator('#find').fill('')
   await page.locator('#exports summary').click()
   await page.locator('#period').selectOption('1')
   await page.locator('#size').selectOption('256')
   await page.waitForFunction(()=>ok)
   await page.locator('#later').click()
   assert(await page.evaluate(()=>!playing))
   for(const id of ['png','gif','apng']){
     const download=page.waitForEvent('download')
     await page.locator('#'+id).click()
     const d=await download, bytes=require('node:fs').readFileSync(await d.path())
     assert(bytes.length>500&&bytes.includes(Buffer.from(id==='apng'?'acTL':id==='gif'?'GIF89a':'IHDR')),id)
     console.log(d.suggestedFilename(),bytes.length)
   }
   await page.locator('#apng').click();await page.locator('#cancel').click()
   await page.waitForFunction(()=>!job&&$('notice').textContent.includes('cancelled'))
   await edit.fill('mirror(🔥)');await page.waitForTimeout(720)
   await page.reload();assert.equal(await edit.inputValue(),'mirror(🔥)')
   await page.waitForFunction(()=>ok)
   assert.deepEqual(requests,[file,file])
   assert.deepEqual(errors,[])
   console.log('Cancel, draft and standalone OK')
   const phone=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true})
   phone.setDefaultTimeout(8000)
   await phone.goto(file)
   const mobileEdit=phone.locator('#src')
   await mobileEdit.fill('y(no)')
   await mobileEdit.evaluate(el=>el.setSelectionRange(2,4))
   await phone.locator('#pickEmoji').tap()
   await phone.locator('#emojiSearch').fill('猫')
   await phone.locator('#emojiGrid button').first().tap()
   assert.equal(await mobileEdit.inputValue(),'y(🐱)')
   await mobileEdit.fill('yes\n'.repeat(40)+':')
   await phone.waitForFunction(()=>src.scrollTop>0&&$('emojiPicker').getBoundingClientRect().bottom<=one('.code').getBoundingClientRect().bottom)
   await phone.locator('#emojiGrid button').first().tap()
   assert.equal(await mobileEdit.inputValue(),'yes\n'.repeat(40)+'㊗️')
   console.log('Touch picker and scrolled editor OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
