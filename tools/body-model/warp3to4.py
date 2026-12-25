from load import *
pairs={'right hip bone':16586,'left hip bone':16587,'right humerus':23130,'left humerus':23131,'right femur':24474,'left femur':24475,'right seventh rib':8229,'left seventh rib':8256,'right scapula':13395,'left scapula':13396,'third lumbar vertebra':13074,'right external oblique':13336,'left external oblique':13337,'body of sternum':7487,'manubrium':7486,'right tenth rib':8445,'left tenth rib':8472,'sixth thoracic vertebra':9945}
def toY(v): return np.stack([v[:,0],v[:,2],-v[:,1]],1)/1000
rows=[[],[],[]];rhs=[[],[],[]]
def feat(p): 
    x,y,z=p[...,0],p[...,1]-1.1,p[...,2]-0.1
    return np.stack([x*0+1,x,y,z,x*x,y*y,z*z,x*y,y*z,x*z,y*y*y],-1)
for n,i in pairs.items():
    ids=byname(n)
    if not ids: print('missing',n);continue
    u=toY(stl(i)[0]); v,_=part(ids[0])
    for a in range(3):
        for s in (1,-1):
            k=np.argmax(u[:,a]*s); val=(v[:,a]*s).max()*s
            rows[a].append(feat(u[k]));rhs[a].append(val)
C=[]
for a in range(3):
    M=np.array(rows[a]);b=np.array(rhs[a]);c,*_=np.linalg.lstsq(M,b,rcond=1e-6);C.append(c)
    r=M@c-b;print('axis',a,'rms mm',np.sqrt((r**2).mean())*1000,'max',abs(r).max()*1000)
C=np.array(C)
def warp(i):
    v,f=stl(i);return feat(toY(v))@C.T,f
if __name__=='__main__':
    for i in (13377,13378,13358,13892):
        v,f=warp(i);print(i,v.min(0).round(3),v.max(0).round(3),len(v),len(f))
    # check on external oblique
    from scipy.spatial import cKDTree
    v,_=warp(13336);t,_=part(byname('right external oblique')[0]);d,_=cKDTree(v).query(t);print('EO dist mm',np.percentile(d*1000,[50,90,99]))
