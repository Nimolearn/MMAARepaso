import base64
src='src/'
html=open(src+'index.html').read()
fox='data:image/png;base64,'+base64.b64encode(open('fox256.png','rb').read()).decode()
dep='/home/claude/deps/node_modules/'
rep={'__CSS__':open(src+'style.css').read(),'__MQTT__':open(dep+'mqtt/dist/mqtt.min.js').read(),'__PEER__':open(dep+'peerjs/dist/peerjs.min.js').read().replace('//# sourceMappingURL','//'),
'__MUSIC__':open(src+'music.js').read(),'__CONTENT__':open(src+'content.js').read(),'__FORUM__':open(src+'forum.js').read(),'__GFX__':open(src+'gfx.js').read()+'\n'+open(src+'sprites.js').read(),'__GAME__':open(src+'game.js').read()}
for k in ['__CSS__','__MQTT__','__PEER__','__MUSIC__','__CONTENT__','__FORUM__','__GFX__','__GAME__']:
    v=rep[k].replace('</script','<\\/script')
    html=html.replace(k,v.replace('\\','\\\\') if False else v)
html=html.replace('__FOX__',fox)
open('nimolearn.html','w').write(html)
print(len(html))
