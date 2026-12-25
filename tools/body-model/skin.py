from rig import *
import sys
Y=lambda k:J[k][1]
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
SIDES=(('left','l',1),('right','r',-1))
# ---- joints list (order = index)
JN=['root','pelvis','sp1','sp2','sp3','neck','head']
PAR={'root':None,'pelvis':'root','sp1':'pelvis','sp2':'sp1','sp3':'sp2','neck':'sp3','head':'neck'}
for s in 'lr':
    for n,p in (('clav','sp3'),('uarmh','clav'),('uarm0','clav'),('uarm','uarm0'),('farmh','uarm'),('farm','uarm'),('ftw','farm'),('hand','ftw')): JN.append(f'{n}_{s}');PAR[f'{n}_{s}']=f'{p}_{s}' if p!='sp3' else p
    for k in range(5):
        for q in range(3): JN.append(f'f{k}{q}_{s}');PAR[f'f{k}{q}_{s}']=f'hand_{s}' if q==0 else f'f{k}{q-1}_{s}'
    for n,p in (('thighh','pelvis'),('thigh','pelvis'),('shinh','thigh'),('shin','thigh'),('foot','shin'),('toe','foot')): JN.append(f'{n}_{s}');PAR[f'{n}_{s}']=p if p=='pelvis' else f'{p}_{s}'
POS=dict(J);POS['root']=np.zeros(3)
for s in 'lr':
    POS[f'uarmh_{s}']=POS[f'uarm0_{s}']=J[f'uarm_{s}'];POS[f'farmh_{s}']=J[f'farm_{s}'];POS[f'thighh_{s}']=J[f'thigh_{s}'];POS[f'shinh_{s}']=J[f'shin_{s}']
    POS[f'ftw_{s}']=(J[f'farm_{s}']*.5+J[f'hand_{s}']*.5)
JI={n:i for i,n in enumerate(JN)};NJ=len(JN)
# ---- bones trees
T={}
tor=[raw('hip bone','left'),raw('hip bone','right'),raw('sacrum')]+[raw(o+' rib',s) for o in 'second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split() for s in ('left','right')]+[raw('body of sternum'),raw('manubrium')]+[raw(o+' costal cartilage',s) for o in 'second third fourth fifth sixth seventh'.split() for s in ('left','right')]+[raw(o+' lumbar vertebra') for o in 'first second third fourth fifth'.split()]+[raw(o+' thoracic vertebra') for o in 'second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split()]
T['tor']=cKDTree(np.concatenate(tor))
T['pel']=cKDTree(np.concatenate(tor[:3]))
for s,c,sg in SIDES:
    T['clav_'+c]=cKDTree(np.r_[raw('scapula',s),raw('clavicle',s)])
    T['uarm_'+c]=cKDTree(raw('humerus',s));T['farm_'+c]=cKDTree(np.r_[raw('radius',s),raw('ulna',s)])
    T['thigh_'+c]=cKDTree(raw('femur',s));T['shin_'+c]=cKDTree(np.r_[raw('tibia',s),raw('fibula',s)])
def torso(v,neck=False):
    y=v[:,1];K=['pelvis','sp1','sp2','sp3']+(['neck','head'] if neck else [])
    c=[None,(Y('sp1')-.045,Y('sp1')+.045),(Y('sp2')-.055,Y('sp2')+.05),(Y('sp3')-.075,Y('sp3')+.05),(Y('neck')-.03,Y('neck')+.035),(Y('head')-.035,Y('head')+.012)]
    W=np.zeros((len(v),NJ));up=np.ones(len(v))
    st=[np.ones(len(v))]+[sm(*c[i],y) for i in range(1,len(K))]+[np.zeros(len(v))]
    for i,k in enumerate(K): W[:,JI[k]]=st[i]*(1-st[i+1])*1
    return W/W.sum(1,keepdims=True)
def share(v,keys,p=4):
    d=np.stack([T[k].query(v)[0] for k in keys],1)+.004
    w=d**-float(p);return w/w.sum(1,keepdims=True)
ALLOW={'upper_chest':['tor','uarm'],'chest':['tor','uarm'],'front_delt':['clav','uarm'],'side_delt':['clav','uarm'],'rear_delt':['clav','uarm'],'traps':['torn','clav'],'mid_back':['tor','clav'],'lats':['tor','uarm'],'lower_back':['tor'],'biceps':['clav','uarm','farm'],'triceps':['clav','uarm','farm'],'forearms':['uarm','farm'],'abs':['tor'],'obliques':['tor'],'glutes':['pel','thigh'],'quads':['pel','thigh','shin'],'hamstrings':['pel','thigh','shin'],'adductors':['pel','thigh','shin'],'tendon':['pel','thigh','shin'],'calves':['thigh','shin','foot'],'shins':['shin','foot'],'neck':['torn']}
SP={'infraspinatus muscle':['clav','uarm'],'teres major':['clav','uarm'],'teres minor':['clav','uarm'],'supraspinatus':['clav','uarm'],'serratus anterior':['tor','clav'],'levator scapulae':['torn','clav'],'anconeus':['uarm','farm'],'brachialis':['uarm','farm'],'coracobrachialis':['clav','uarm']}
BJ={'hip bone':'pelvis','sacrum':'pelvis','femur':'thigh','tibia':'shin','fibula':'shin','patella':'shinh','humerus':'uarm','radius':'farm','ulna':'farm','scapula':'clav','clavicle':'clav','body of sternum':'sp3','manubrium':'sp3','xiphoid process':'sp3','fifth lumbar vertebra':'pelvis','external intercostal muscle':'sp3'}
def bonejoint(n):
    if n in BJ: return BJ[n]
    if 'lumbar' in n: return 'sp1'
    if 'cervical' in n: return 'neck'
    if n.split()[0] in('eleventh','twelfth') and 'thoracic' in n: return 'sp2'
    return 'sp3'
def side_of(o): return {'left':'l','right':'r'}.get(o['side'],'')
def limb_expand(v,S,c):
    """S: dict of shares -> joint weights with half joints + twist stages"""
    W=np.zeros((len(v),NJ));z=np.zeros(len(v))
    def pair(a,b,h):   # a parent share, b child share
        m=np.minimum(a,b)
        return a-m,b-m,2*m
    if 'uarm' in S:
        pk='clav' if 'clav' in S else 'tor'
        pa,u,h=pair(S.get(pk,z).copy(),S['uarm'].copy(),0);
        f=S.get('farm',z).copy();u2,f,e=pair(u,f,0)
        a=J['uarm_'+c];b=J['farm_'+c];t=np.clip(((v-a)@(b-a))/((b-a)@(b-a)),0,1);tw=sm(.25,.8,t)
        W[:,JI['uarmh_'+c]]+=h;W[:,JI['uarm0_'+c]]+=u2*(1-tw);W[:,JI['uarm_'+c]]+=u2*tw;W[:,JI['farmh_'+c]]+=e
        if pk=='clav': W[:,JI['clav_'+c]]+=pa
        else: W+=torso(v)*pa[:,None]
        a=J['farm_'+c];b=J['hand_'+c];t=np.clip(((v-a)@(b-a))/((b-a)@(b-a)),0,1.1)
        w1=sm(.28,.72,t);w2=sm(.66,1.02,t)
        W[:,JI['farm_'+c]]+=f*(1-w1);W[:,JI['ftw_'+c]]+=f*w1*(1-w2);W[:,JI['hand_'+c]]+=f*w1*w2
    elif 'thigh' in S:
        p,th,h=pair(S.get('pel',z).copy(),S['thigh'].copy(),0);sn=S.get('shin',z).copy();th,sn,k=pair(th,sn,0)
        W[:,JI['pelvis']]+=p;W[:,JI['thighh_'+c]]+=h;W[:,JI['thigh_'+c]]+=th;W[:,JI['shinh_'+c]]+=k
        ft=sm(.115,.045,v[:,1]) if 'foot' in S else z
        W[:,JI['shin_'+c]]+=sn*(1-ft);W[:,JI['foot_'+c]]+=sn*ft
    elif 'shin' in S:
        ft=sm(.115,.045,v[:,1]);W[:,JI['shin_'+c]]=1-ft;W[:,JI['foot_'+c]]=ft
    else:
        tk='torn' if 'torn' in S else 'tor'
        W+=torso(v,tk=='torn')*S[tk][:,None]
        if 'clav' in S: W[:,JI['clav_'+c]]+=S['clav']
    return W
items=[]
for o in parts:
    v,f=o['v'],o['f'];c=side_of(o);g=o['group']
    if o['kind']=='bone':
        n=o['name'];jn=bonejoint(n)
        if o['name']=='external intercostal muscle': pass
        W=np.zeros((len(v),NJ));k=jn if jn in JI else f'{jn}_{c}'
        W[:,JI[k]]=1
        items.append([v,f,W,'bone',c,n]);continue
    if o['kind']!='muscle' or o['name']=='internal oblique': continue
    keys=SP.get(o['name'],ALLOW[g])
    dk=[k for k in keys if k!='foot']
    tk=[('tor' if k=='torn' else k) if k in('tor','torn','pel') else f'{k}_{c}' for k in dk]
    s=share(v,tk) if len(tk)>1 else np.ones((len(v),1))
    # laplacian smoothing of shares on kNN
    if len(tk)>1:
        nb=cKDTree(v).query(v,k=min(9,len(v)))[1]
        for _ in range(8): s=s*.4+s[nb].mean(1)*.6
        s/=s.sum(1,keepdims=True)
    S={k:s[:,i] for i,k in enumerate(dk)}
    if 'foot' in keys: S['foot']=1
    if o['name'] in ('trapezius',): pass
    W=limb_expand(v,S,c)
    items.append([v,f,W,g,c,o['name']])
# ---- cut external oblique aponeurosis over rectus abdominis
rect=np.concatenate([i[0] for i in items if i[5]=='rectus abdominis'])
ys=np.linspace(rect[:,1].min(),rect[:,1].max(),60);xo=[];xi=[];zf=[]
for y in ys:
    q=rect[abs(rect[:,1]-y)<.012];xo.append(np.percentile(abs(q[:,0]),98));md=q[abs(q[:,0])<np.percentile(abs(q[:,0]),18)];xi.append(np.percentile(abs(q[:,0]),3));zf.append(np.percentile(md[:,2],70))
from scipy.ndimage import gaussian_filter1d as gf
xo=gf(np.array(xo),4,mode='nearest');xi=gf(np.array(xi),2,mode='nearest');zf=gf(np.array(zf),2.5,mode='nearest')
def clip(v,f,W,sv):
    """keep s>0, splitting triangles on the line s=0"""
    V=[*v];S=[*sv];WW=[*W];F=[];cache={}
    def cut(i,j):
        k=(min(i,j),max(i,j))
        if k not in cache:
            t=S[i]/(S[i]-S[j]);cache[k]=len(V);V.append(V[i]*(1-t)+V[j]*t);WW.append(WW[i]*(1-t)+WW[j]*t);S.append(0.)
        return cache[k]
    for tr in f:
        p=[i for i in tr if S[i]>0]
        if len(p)==3: F.append(list(tr));continue
        if not p: continue
        out=[]
        for a_,b_ in ((tr[0],tr[1]),(tr[1],tr[2]),(tr[2],tr[0])):
            if S[a_]>0: out.append(a_)
            if (S[a_]>0)!=(S[b_]>0): out.append(cut(a_,b_))
        for k in range(1,len(out)-1): F.append([out[0],out[k],out[k+1]])
    return np.array(V),np.array(F),np.array(WW)
for it in items:
    if it[5]=='external oblique':
        v=it[0];lim=np.interp(v[:,1],ys,xo)-.003
        sv=np.where((v[:,2]>.0),abs(v[:,0])-lim,1.0);top=np.clip((v[:,1]-(ys[-1]+.002))/.02,0,1);sv=np.maximum(sv,np.where(v[:,1]>ys[-1]+.002,.001+top,-1))
        it[0],it[1],it[2]=clip(v,it[1],it[2],sv)
# linea alba strip
n=60;hw=xi+.009;sv_=[];sf=[]
for i,y in enumerate(ys):
    for u in (-1,-.5,0,.5,1): sv_.append([u*hw[i],y,zf[i]-.004-.002*(1-abs(u))])
for i in range(n-1):
    for k in range(4):
        q=i*5+k;sf+=[[q,q+1,q+6],[q,q+6,q+5]]
sv_=np.array(sv_);items.append([sv_,np.array(sf),torso(sv_),'tendon','','linea alba'])
for it in items:
    if it[5]=='latissimus dorsi':
        v,f=it[0],it[1];cc=v[f].mean(1);lb=np.clip((1.20-cc[:,1])/.2,0,1)
        m=(cc[:,1]<1.185)&(abs(cc[:,0])<.028+.05*lb)
        it[1]=f[~m];items.append([v,f[m],it[2],'lower_back',it[4],'thoracolumbar fascia'])
    if it[5] in('descending part of trapezius',): pass
# ---- skin crops
from gather import simp
sk=[o for o in parts if o['kind']=='skin'][0]
m=trimesh.Trimesh(*simp(sk['v'],sk['f'],1),process=True)
def crop(m,planes):
    for o,n in planes: m=m.slice_plane(o,n)
    return m
def biggest(m):
    cs=m.split(only_watertight=False);return max(cs,key=lambda q:len(q.faces))
nk=np.array([0,-.0,0.]) 
# mannequin head: outer surface sampled along rays, then smoothed
def mannequin():
    from embreex import rtcore_scene as rtcs
    from embreex.mesh_construction import TriangleMesh
    hc=np.array([0,1.612,.0]);ic=trimesh.creation.icosphere(subdivisions=5,radius=1.0);d=np.array(ic.vertices)
    sc=rtcs.EmbreeScene();vv=np.array(m.vertices);TriangleMesh(sc,vv[np.array(m.faces)].astype(np.float32))
    for o in parts:
        if o['group'] in('sclera','lip'): TriangleMesh(sc,o['v'][o['f']].astype(np.float32))
    R0=np.where((d[:,1]<-.3),.153,.4);t=sc.run((hc+d*R0[:,None]).astype(np.float32),(-d).astype(np.float32),query='DISTANCE');r=R0-np.clip(t,0,R0-.05)
    r=np.minimum(r,.17);nb=ic.vertex_neighbors
    nbm=[list(n) for n in nb]
    K=max(len(n) for n in nbm);A_=np.array([n+[n[0]]*(K-len(n)) for n in nbm])
    face=(d[:,2]>.35)&(d[:,1]>-.75)
    # close eye sockets: pull local hollows outward
    for _ in range(3): r=np.maximum(r,np.median(r[A_],1))
    for k in range(14):
        r2=r[A_].mean(1);r=np.where(face&(k>=9),r,r*.5+r2*.5)
    v=hc+d*r[:,None];h=trimesh.Trimesh(v,ic.faces,process=False)
    return h.slice_plane((0,1.512,.03),(0,1,.35))
def hug(v,o,n,axis_pt,axis_dir,depth=.022,amt=.0045):
    o=np.array(o);n=np.array(n,float);n/=np.linalg.norm(n);h=(v-o)@n;w=np.clip(1-h/depth,0,1)**2
    ad=np.array(axis_dir,float);ad/=np.linalg.norm(ad);q=v-axis_pt;rad=q-(q@ad)[:,None]*ad;L=np.linalg.norm(rad,axis=1,keepdims=True)
    return v-rad/np.maximum(L,1e-6)*np.minimum(amt*w[:,None],L*.3)
head=mannequin()
def rigid(v,k): W=np.zeros((len(v),NJ));W[:,JI[k]]=1;return W
hv,hf=np.array(head.vertices),np.array(head.faces);hv,hf=simp(hv,hf,22);hv=hug(hv,(0,1.512,.03),(0,1,.35),J['neck'],(0,1,.12),.025,.007)
items.append([hv,hf,rigid(hv,'head'),'skin','','head'])
for o in parts:
    pass
for s,c,sg in SIDES:
    a=J['farm_'+c];b=J['hand_'+c];n=(b-a)/np.linalg.norm(b-a)
    h=crop(m,[(b-n*.05,n),((sg*.2,0,0),(sg,0,0))]);v=hug(np.array(h.vertices),b-n*.05,n,b,n,.03,.0085);f=np.array(h.faces)
    W=np.zeros((len(v),NJ))
    # finger weights: nearest finger chain
    segs=[];ks=[]
    for k in range(5):
        pts=[J[f'f{k}{q}_{c}'] for q in range(3)];tip=pts[2]+(pts[2]-pts[1])*.95;pts.append(tip)
        if k: segs.append((J['hand_'+c],pts[0]));ks.append(('hand_'+c,k,-1))
        else: segs.append((J['hand_'+c],pts[0]));ks.append(('hand_'+c,k,-1))
        for q in range(3): segs.append((pts[q],pts[q+1]));ks.append((f'f{k}{q}_{c}',k,q))
    def dseg(p,a,b):
        t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-(a+t[:,None]*(b-a)),axis=1)
    D=np.stack([dseg(v,*q) for q in segs],1);w=(D+.002)**-5.;w/=w.sum(1,keepdims=True)
    # forbid bleeding between different fingers
    fk=np.array([k[1] if k[2]>=0 else -1 for k in ks]);best=np.array([w[:,fk==k].sum(1) for k in range(5)]).argmax(0)
    for i in range(len(segs)):
        bad=(fk[i]>=0)&(best!=fk[i]) if fk[i]>=0 else np.zeros(len(v),bool);w[bad,i]=0
    w/=w.sum(1,keepdims=True)
    for i,k in enumerate(ks): W[:,JI[k[0]]]+=w[:,i]
    nb=[list(x) for x in h.vertex_neighbors]
    for _ in range(2): W=np.array([W[i]*.5+W[n_].mean(0)*.5 if n_ else W[i] for i,n_ in enumerate(nb)])
    items.append([v,f,W,'skin',c,'handskin'])
    h=crop(m,[((0,.105,0),(0,-1,-.15)),((sg*.001,0,0),(sg,0,0))]);v=hug(np.array(h.vertices),(0,.105,0),(0,-1,-.15),J['foot_'+c],(0,1,.1),.03,.006);f=np.array(h.faces)
    W=np.zeros((len(v),NJ));t=sm(.03,-.012,-(v[:,2]-J['toe_'+c][2])+0*v[:,0]);sh=sm(.085,.115,v[:,1])
    W[:,JI['toe_'+c]]=t;W[:,JI['foot_'+c]]=(1-t)*(1-sh);W[:,JI['shin_'+c]]=(1-t)*sh
    items.append([v,f,W,'skin',c,'footskin'])
pickle.dump((items,JN,PAR,{k:np.array(v) for k,v in POS.items()}),open('items.pkl','wb'))
import collections
c=collections.Counter()
for i in items:c[i[3]+('/'+i[5] if i[3]=='skin' else '')]+=len(i[1])
print(NJ,c,sum(c.values()))
