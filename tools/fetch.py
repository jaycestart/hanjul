# Poly Haven(CC0) 무늬·모형·하늘을 downloads/ 로 받는다. 이미 있으면 건너뛴다
import json,os,sys,hashlib,urllib.request as u
from concurrent.futures import ThreadPoolExecutor as P
R=sys.argv[1]
def raw(x):return u.urlopen(u.Request(x,headers={'User-Agent':'asset-fetch'}),timeout=120).read()
get=lambda a:json.loads(raw('https://api.polyhaven.com/files/'+a))
T='leafy_grass snow_02 rock_face_03 cliff_side bark_brown_02 thatch_roof_angled moon_01 clay_roof_tiles_02 denim_fabric weathered_brown_planks brown_mud_leaves_01'.split()
M='island_tree_02 grass_medium_01 shrub_02 boulder_01 moon_rock_01 moon_rock_03 rock_07 wooden_crate_01'.split()
H='kloofendal_48d_partly_cloudy_puresky industrial_sunset_puresky dikhololo_night'.split()
J=[]
def add(f,path):J.append((f['url'],os.path.join(R,path),f['md5']))
for a in T:
    q=get(a)
    for k in q:
        if k.lower() in('diffuse','arm','nor_gl') and 'jpg' in q[k].get('1k',{}):add(q[k]['1k']['jpg'],f'tex/{a}_{k}.jpg')
for a in M:
    q=get(a)['gltf']['1k']['gltf'];add(q,f'{a}/{a}.gltf')
    for n,v in q['include'].items():
        assert '..' not in n and not os.path.isabs(n);add(v,f'{a}/{n}')
for a in H:add(get(a)['hdri']['2k']['hdr'],f'hdr/{a}.hdr')
def do(j):
    url,p,h=j
    if os.path.exists(p):return 0
    d=raw(url);assert hashlib.md5(d).hexdigest()==h,p
    os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(d);return len(d)
with P(8) as p:print(len(J),'개',round(sum(p.map(do,J))/1e6,1),'MB')
