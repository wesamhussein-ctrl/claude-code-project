import json,os,numpy as np
R=os.environ['BODY_DATA'].rstrip('/')+'/'  # مجلد فيه human-atlas و bp3
A=json.load(open(R+'human-atlas/public/models/atlas.json'))
B=[open(R+f'human-atlas/public/models/body-{i}.bin','rb').read() for i in range(15)]
P={p['id']:p for p in A['parts']}
def part(id):
    p=P[id];b=B[p['chunk']]
    v=np.frombuffer(b,np.float32,p['vertexCount']*3,p['positions']).reshape(-1,3).astype(np.float64)
    f=np.frombuffer(b,np.uint32,p['indexCount'],p['indices']).reshape(-1,3).astype(np.int64)
    return v,f
def stl(i):
    b=open(R+f'bp3/assets/BodyParts3D_data/stl/FMA{i}.stl','rb').read()
    n=np.frombuffer(b,np.uint32,1,80)[0]
    d=np.frombuffer(b,np.dtype([('n','<3f4'),('v','<9f4'),('a','<u2')]),n,84)
    v=d['v'].reshape(-1,3).astype(np.float64)
    u,inv=np.unique(np.round(v,4),axis=0,return_inverse=True)
    f=inv.reshape(-1,3); f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    return u,f
def byname(n): return [p['id'] for p in A['parts'] if p['name'].lower()==n]
