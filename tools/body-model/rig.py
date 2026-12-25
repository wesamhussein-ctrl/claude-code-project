import pickle,numpy as np,json,base64,trimesh
from scipy.spatial import cKDTree
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
parts=pickle.load(open('parts.pkl','rb'))
def get(n,s=''):
    for o in parts:
        if o['name']==n and o['side']==s: return o
    raise KeyError((n,s))
from load import part
from gather import NM
def raw(n,s=''):
    for i,x in NM[n]:
        if x==s: return part(i)[0]
    raise KeyError(n)
def sphere(p):
    M=np.c_[2*p,np.ones(len(p))];b=(p**2).sum(1);c,*_=np.linalg.lstsq(M,b,rcond=None);return c[:3]
def ctr(v): return (v.min(0)+v.max(0))/2
J={}
J['pelvis']=ctr(raw('sacrum'));J['pelvis'][1]+=.0
hip=[]
for s,sg in (('left',1),('right',-1)):
    f=raw('femur',s);top=f[f[:,1]>f[:,1].max()-.06];med=top[np.argmin(top[:,0]*sg)]
    head=top[np.linalg.norm(top-(med+np.array([sg*.02,0,0])),axis=1)<.03];c=sphere(head)
    J['thigh_'+s[0]]=c
    kn=f[f[:,1]<f[:,1].min()+.035];J['shin_'+s[0]]=ctr(kn)+np.array([0,.004,-.004])
    ta=raw('talus',s);J['foot_'+s[0]]=np.array([ctr(ta)[0],ta[:,1].max()-.008,ctr(ta)[2]-.004])
    mt=[raw(o+' metatarsal bone',s) for o in ('first','second','third','fourth','fifth')]
    h=np.array([m[np.argmax(m[:,2])] for m in mt]);J['toe_'+s[0]]=np.array([h[:,0].mean(),.018,h[:,2].mean()-.012])
    hu=raw('humerus',s);top=hu[hu[:,1]>hu[:,1].max()-.045];med=top[np.argmin(top[:,0]*sg)]
    head=top[np.linalg.norm(top-(med+np.array([sg*.02,0,0])),axis=1)<.027];J['uarm_'+s[0]]=sphere(head)
    el=hu[hu[:,1]<hu[:,1].min()+.022];J['farm_'+s[0]]=ctr(el)+np.array([0,.004,0])
    J['hand_'+s[0]]=ctr(np.r_[raw('lunate',s),raw('scaphoid',s)])
    cl=raw('clavicle',s);J['clav_'+s[0]]=cl[np.argmin(cl[:,0]*sg)]
    fing=['thumb','index finger','middle finger','ring finger','little finger']
    for k,fn in enumerate(fing):
        mc=raw(('first','second','third','fourth','fifth')[k]+' metacarpal bone',s)
        pr=raw('proximal phalanx of '+fn,s);di=raw('distal phalanx of '+fn,s)
        seq=[]
        up=lambda v:v[v[:,1]>v[:,1].max()-.006].mean(0)
        seq.append(up(pr))
        if k: seq.append(up(raw('middle phalanx of '+fn,s)))
        else: seq.insert(0,up(mc))
        seq.append(up(di))
        for q,p in enumerate(seq): J[f'f{k}{q}_{s[0]}']=p
D=lambda n:ctr(raw(n))
J['sp1']=D('intervertebral disk of fifth lumbar vertebra') if 'intervertebral disk of fifth lumbar vertebra' in NM else D('fifth lumbar vertebra')
J['sp2']=D('intervertebral disk of twelfth thoracic vertebra') if 'intervertebral disk of twelfth thoracic vertebra' in NM else D('first lumbar vertebra')
J['sp3']=D('eighth thoracic vertebra');J['sp3'][2]+=.02
J['neck']=D('seventh cervical vertebra');J['neck'][2]+=.012
J['head']=D('atlas')
for k in ('pelvis','sp1','sp2','sp3','neck','head'): J[k][0]=0
if __name__=='__main__':
    for k,v in J.items():
        if not k.startswith('f') or k[1] in 'o1a': print(k,(v*1000).round(0))
