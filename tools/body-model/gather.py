from load import *
from warp3to4 import warp
import fast_simplification as fs, pickle, time
# muscle groups -> dataset names (paired)
G={
'upper_chest':['clavicular part of pectoralis major'],
'chest':['sternocostal part of pectoralis major','abdominal part of pectoralis major'],
'front_delt':['clavicular part of deltoid'],'side_delt':['acromial part of deltoid'],'rear_delt':['spinal part of deltoid'],
'traps':['descending part of trapezius','levator scapulae'],
'mid_back':['transverse part of trapezius','ascending part of trapezius','rhomboid major','rhomboid minor','infraspinatus muscle','teres major','teres minor','supraspinatus'],
'lats':[],
'lower_back':['longissimus thoracis','iliocostalis lumborum','iliocostalis thoracis','spinalis thoracis','serratus posterior inferior'],
'biceps':['long head of biceps brachii','short head of biceps brachii','brachialis','coracobrachialis'],
'triceps':['long head of triceps brachii','lateral head of triceps brachii','medial head of triceps brachii','anconeus'],
'forearms':['brachioradialis','extensor carpi radialis brevis','extensor carpi radialis longus','extensor carpi ulnaris','extensor digiti minimi','extensor digitorum','flexor carpi radialis','flexor digitorum superficialis','flexor digitorum profundus','humeral head of flexor carpi ulnaris','ulnar head of flexor carpi ulnaris','palmaris longus','humeral head of pronator teres','abductor pollicis longus','extensor pollicis brevis','flexor pollicis longus','extensor pollicis longus','extensor indicis','supinator','pronator quadratus'],
'abs':[],
'obliques':['external oblique','serratus anterior'],
'glutes':['gluteus maximus','gluteus medius','tensor fasciae latae'],
'quads':['rectus femoris','vastus lateralis','vastus medialis','vastus intermedius','sartorius'],
'hamstrings':['long head of biceps femoris','short head of biceps femoris','semimembranosus','semitendinosus'],
'adductors':['adductor longus','adductor magnus','adductor brevis','gracilis','pectineus'],
'calves':['lateral head of gastrocnemius','medial head of gastrocnemius','soleus','calcaneal tendon','fibularis longus','fibularis brevis'],
'shins':['tibialis anterior','extensor digitorum longus','extensor hallucis longus','fibularis tertius','tibialis posterior','flexor digitorum longus','flexor hallucis longus'],
'neck':['sternocleidomastoid','scalenus anterior','scalenus medius','scalenus posterior','splenius capitis','semispinalis capitis','sternohyoid','omohyoid','splenius cervicis','sternothyroid','thyrohyoid'],
'tendon':['iliotibial tract'],
}
BONE=['hip bone','femur','tibia','fibula','patella','humerus','radius','ulna','scapula','clavicle','sacrum','body of sternum','manubrium','xiphoid process']+\
 [f'{o} rib' for o in 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split()]+\
 [f'{o} costal cartilage' for o in 'first second third fourth fifth sixth seventh'.split()]+\
 [f'{o} lumbar vertebra' for o in 'first second third fourth fifth'.split()]+[f'{o} thoracic vertebra' for o in 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split()]+\
 [f'{o} cervical vertebra' for o in 'third fourth fifth sixth seventh'.split()]+['external intercostal muscle']
import re
NM={}
for p in A['parts']:
    n=p['name'].lower(); side='left' if re.search(r'\bleft\b',n) else 'right' if re.search(r'\bright\b',n) else ''
    NM.setdefault(re.sub(r'\b(left|right) ','',n),[]).append((p['id'],side))
def ids_for(n): return NM.get(n,[])
def simp(v,f,mm2):
    e=v[f];area=np.linalg.norm(np.cross(e[:,1]-e[:,0],e[:,2]-e[:,0]),axis=1).sum()/2*1e6
    target=max(60,int(area/mm2))
    # weld
    u,inv=np.unique(np.round(v,6),axis=0,return_inverse=True);f=inv.reshape(-1)[f];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    if len(f)<=target: return u,f
    a,b=fs.simplify(u.astype(np.float32),f.astype(np.int32),target_count=target,agg=4)
    return a.astype(np.float64),b.astype(np.int64)
out=[]
MM={'default':60,'forearms':38,'neck':45,'biceps':50,'triceps':50,'front_delt':45,'side_delt':45,'rear_delt':45,'shins':50,'abs':45}
for g,names in G.items():
    for n in names:
        L=ids_for(n)
        if not L: print('MISSING',n)
        for i,s in L:
            v,f=part(i);v,f=simp(v,f,MM.get(g,MM['default']));out.append(dict(name=n,side=s,group=g,kind='muscle',v=v,f=f))
for g,n,i,s in [('abs','rectus abdominis',13378,'left'),('abs','rectus abdominis',13377,'right'),('lats','latissimus dorsi',13359,'left'),('lats','latissimus dorsi',13358,'right'),('obliques','internal oblique',13893,'left'),('obliques','internal oblique',13892,'right')]:
    v,f=warp(i);v,f=simp(v,f,MM.get(g,60));out.append(dict(name=n,side=s,group=g,kind='muscle',v=v,f=f))
for n in BONE:
    L=ids_for(n)
    if not L: print('MISSING bone',n)
    for i,s in L:
        v,f=part(i);v,f=simp(v,f,90);out.append(dict(name=n,side=s,group='bone',kind='bone',v=v,f=f))
v,f=part(byname('skin')[0]);out.append(dict(name='skin',side='',group='skin',kind='skin',v=v,f=f))
for n in ['sclera','eyebrow','lip','iris']:
    for i,s in ids_for(n):
        v,f=part(i);v,f=simp(v,f,12);out.append(dict(name=n,side=s,group=n,kind='face',v=v,f=f))
pickle.dump(out,open('parts.pkl','wb'))
import collections
c=collections.Counter()
for o in out:c[o['group']]+=len(o['f'])
print(c,sum(c.values()))
