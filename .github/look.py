import glob,sys,io,base64,json,os,subprocess
from PIL import Image
L=[Image.open(f).convert('RGB') for f in sorted(glob.glob('shots/*.png'), key=lambda f:f.replace('.png','.a').replace('-after.a','.b'))]
for m in L: m.thumbnail((360,800) if len(L)<3 else (200,440))
W=Image.new('RGB',(sum(m.width+8 for m in L),max(m.height for m in L)),'#777');x=0
for m in L: W.paste(m,(x,0));x+=m.width+8
for q in (70,55,40,28,18,10):
    b=io.BytesIO();W.save(b,'WEBP',quality=q,method=6);t=base64.b64encode(b.getvalue()).decode()
    if len(t)<64000: break
print('LOOK '+t)
