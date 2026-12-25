import pickle,numpy as np,json,base64
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
items,JN,PAR,POS=pickle.load(open('items.pkl','rb'));JI={n:i for i,n in enumerate(JN)}
GR=['bone','skin','eye','neck','tendon','upper_chest','chest','front_delt','side_delt','rear_delt','traps','mid_back','lats','lower_back','biceps','triceps','forearms','abs','obliques','glutes','quads','hamstrings','adductors','calves','shins']
def region(W,c):
    out=np.zeros(len(W),int)
    for s,k in (('l',1),('r',2)):
        a=W[:,[JI[n+'_'+s] for n in ('uarm0','uarm','farmh','farm','ftw','hand')]+[JI[f'f{i}{q}_{s}'] for i in range(5) for q in range(3)]].sum(1);out[a>.6]=k
        a=W[:,[JI[n+'_'+s] for n in ('thigh','shinh','shin','foot','toe')]].sum(1);out[a>.6]=k+2
    return out
V=[];F=[];W=[];gi=[];it=[];N=[];off=0
for i,(v,f,w,g,c,n) in enumerate(items):
    used=np.unique(f);mp=-np.ones(len(v),int);mp[used]=np.arange(len(used));v=v[used];w=w[used];f=mp[f]
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);nn=np.zeros_like(v)
    for k in range(3): np.add.at(nn,f[:,k],fn)
    nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12
    V.append(v);F.append(f+off);W.append(w);N.append(nn);gi+= [GR.index(g)]*len(v);it+=[i]*len(v);off+=len(v)
V=np.concatenate(V);F=np.concatenate(F);W=np.concatenate(W);N=np.concatenate(N);gi=np.array(gi);it=np.array(it)
R=region(W,None);FR=R[F[:,0]]
rng=np.random.default_rng(1)
n=96;i=np.arange(n)+.5;ph=np.arccos(1-2*i/n);th=np.pi*(1+5**.5)*i;dirs=np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],1)
def scene(mask):
    s=rtcs.EmbreeScene();TriangleMesh(s,V[F[mask]].astype(np.float32));return s
vis=np.zeros(len(V));ao=np.zeros(len(V))
excl={0:[1,2],1:[0,2,3,4],2:[0,1,3,4],3:[1,2,4],4:[1,2,3]}
C=V[F].mean(1);FN=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);FN/=np.linalg.norm(FN,axis=1,keepdims=True)+1e-12
fvis=np.zeros(len(F))
for r in range(5):
    s=scene(~np.isin(FR,excl[r]))
    def cast(P,NN,eps):
        opn=np.zeros(len(P));a=np.zeros(len(P));ws=np.zeros(len(P))
        for d in dirs:
            c=NN@d;m=c>.05
            if not m.any(): continue
            o=(P[m]+NN[m]*eps).astype(np.float32);dd=np.tile(d.astype(np.float32),(m.sum(),1))
            t=s.run(o,dd,distance=True) if False else s.run(o,dd,query='DISTANCE')
            t=np.where((t<=0)|(t>1e10),1e9,t);w=c[m]
            opn[m]+=(t>.3);a[m]+=w*np.clip(t/.09,0,1);ws[m]+=w
        return opn,a/(ws+1e-9)
    m=R==r;o,a=cast(V[m],N[m],.0012);vis[m]=o;ao[m]=a
    m=FR==r;o,a=cast(C[m],FN[m],.0008);fvis[m]=o
G=gi[F[:,0]]
hid=(fvis<=1)&(vis[F].max(1)<=2)
# one ring dilation to be safe
keepv=np.zeros(len(V),bool);keepv[F[~hid].ravel()]=True;hid&=~keepv[F].any(1)
print('hidden',hid.sum(),'of',len(F))
F=F[~hid];used=np.unique(F);mp=-np.ones(len(V),int);mp[used]=np.arange(len(used));F=mp[F];V,N,W,gi,it,ao=[x[used] for x in (V,N,W,gi,it,ao)]
print('verts',len(V),'tris',len(F))
# top4 weights
idx=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,idx,1);w4/=w4.sum(1,keepdims=True);w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1)
lo=V.min(0);hi=V.max(0);q=np.round((V-lo)/(hi-lo)*65535).astype('<u2')
assert len(V)<65536
order=np.arange(len(F))
b=lambda a:base64.b64encode(a.tobytes()).decode()
names=[f'{x[5]}|{x[4]}|{x[3]}' for x in items]
json.dump(dict(v=1,count=[len(V),len(F)],lo=lo.round(5).tolist(),hi=hi.round(5).tolist(),groups=GR,joints=[[n,JI[PAR[n]] if PAR[n] else -1]+[round(float(x),4) for x in POS[n]] for n in JN],
 pos=b(q),nor=b(np.round(N*127).astype('i1')),ji=b(idx.astype('u1')),jw=b(w8.astype('u1')),grp=b(gi.astype('u1')),ao=b(np.round(np.clip(ao,0,1)*255).astype('u1')),idx=b(F.astype('<u2'))),open('model.json','w'),separators=(',',':'))
import os,collections;print(os.path.getsize('model.json')/1e6,'MB',{GR[k]:int(v) for k,v in collections.Counter(G[~hid]).items()})
