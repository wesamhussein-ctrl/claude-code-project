import glob,sys,io,base64,json,os,subprocess
from PIL import Image
L=[Image.open(f).convert('RGB') for f in sorted(glob.glob('shots/*.png'))]
for m in L: m.thumbnail((360,800))
W=Image.new('RGB',(sum(m.width+8 for m in L),max(m.height for m in L)),'#777');x=0
for m in L: W.paste(m,(x,0));x+=m.width+8
for q in (70,55,40,28,18,10):
    b=io.BytesIO();W.save(b,'WEBP',quality=q,method=6);t=base64.b64encode(b.getvalue()).decode()
    if len(t)<64000: break
json.dump({'name':'look-'+sys.argv[1],'head_sha':os.environ['GITHUB_SHA'],'status':'completed','conclusion':'neutral','output':{'title':'look','summary':'q%d'%q,'text':t}},open('p.json','w'))
subprocess.run(['gh','api','-X','POST','repos/'+os.environ['GITHUB_REPOSITORY']+'/check-runs','--input','p.json','--silent'],check=True)
