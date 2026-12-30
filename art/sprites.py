# 나무·풀 그림: 블렌더로 여러 높이에서 찍어 투명 그림으로. blender -b -P art/sprites.py -- <프로젝트> <종류>
import bpy,sys,math,random,os
from mathutils import Vector,Matrix
R,K=sys.argv[-2:];bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=40;S.cycles.use_denoising=True;S.render.film_transparent=True;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='Standard';S.cycles.transparent_max_bounces=24;S.cycles.max_bounces=5
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.78,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
L=bpy.data.lights.new('s','SUN');L.energy=4.2;L.angle=.03;L.color=(1,.94,.84);lo=bpy.data.objects.new('s',L);S.collection.objects.link(lo)
cam=bpy.data.cameras.new('c');cam.type='ORTHO';co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co
root=bpy.data.objects.new('r',None);S.collection.objects.link(root);random.seed(5)
def imp(a):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{R}/downloads/polyhaven/{a}/{a}.gltf');return [o for o in bpy.data.objects if o not in b and o.type=='MESH']
def shot(name,ang,el,size,cz,px,py=None):
    # 카메라는 -y 에서 +y 를 본다. 햇빛은 왼쪽 위 앞에서
    root.rotation_euler=(0,0,ang);e=math.radians(el);d=Vector((0,-math.cos(e),math.sin(e)));co.location=Vector((0,0,cz))+d*60;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=size;cam.clip_end=200
    lo.rotation_euler=Vector((.55,.25,-.8)).to_track_quat('-Z','Y').to_euler();S.render.resolution_x=px;S.render.resolution_y=py or px;S.render.filepath=f'{R}/art/tmp/{name}.png';bpy.ops.render.render(write_still=True);print('ok',name,flush=True)
def hang(o):o.parent=root;o.matrix_parent_inverse=Matrix()
if K=='tree':
    for o in imp('island_tree_02'):hang(o);o.location=(0,0,0)
    for i,a in enumerate((.3,2.4)):
        for j,e in enumerate((4,32,62)):shot(f'tree{i}_{j}',a,e,5.9,1.9,512)
elif K=='grass':
    s=imp('grass_medium_01')
    for o in s:o.hide_render=True
    def put(o,x,y,k,r):
        q=o.copy();S.collection.objects.link(q);q.hide_render=False;q.parent=root;q.location=(x,y,0);q.scale=(k,k,k*1.25);q.rotation_euler=(0,0,r);return q
    big=[o for o in s if 'large' in o.name]
    for t in range(3):
        L2=[put(random.choice(big),random.uniform(-.34,.34),random.uniform(-.06,.06),random.uniform(.9,1.6),random.random()*6.3) for _ in range(15)]
        shot(f'grass{t}',0,10,.95,.18,512,256)
        for q in L2:bpy.data.objects.remove(q)
    for t,o in enumerate(imp('shrub_02')):
        o.hide_render=True
    sh=[o for o in bpy.data.objects if o.name.startswith('shrub_02_')]
    for t,o in enumerate(sorted(sh,key=lambda o:o.name)[:4]):
        o.parent=root;o.location=(0,0,0);o.hide_render=False;shot(f'shrub{t}',t*1.3,18,2.3,.72,384);o.hide_render=True
elif K=='fir':
    import bmesh
    def mat(n,c,snow=0):
        m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.75
        g=t.nodes.new('ShaderNodeNewGeometry');r=t.nodes.new('ShaderNodeValToRGB');h=t.nodes.new('ShaderNodeTexNoise');h.inputs['Scale'].default_value=1.7;r.color_ramp.elements[0].color=(*[v*.55 for v in c],1);r.color_ramp.elements[1].color=(*[v*1.35 for v in c],1);t.links.new(h.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Base Color']);return m
    G=mat('g',(.045,.085,.045));BK=mat('b',(.12,.08,.055));SN=mat('s',(.82,.88,.96))
    def fir(v,H,snow):
        bm=bmesh.new();rn=random.Random(v)
        def strip(a,b,w,mi,up=Vector((0,0,1))):
            d=(b-a);s=d.cross(up);s=(s.normalized() if s.length>1e-6 else Vector((1,0,0)))*w;f=bm.faces.new([bm.verts.new(a-s),bm.verts.new(a+s),bm.verts.new(b+s*.35),bm.verts.new(b-s*.35)]);f.material_index=mi
        for k in range(8):
            a=k/8*6.283;b=(k+1)/8*6.283;r=.13*H/8;f=bm.faces.new([bm.verts.new((math.cos(a)*r,math.sin(a)*r,0)),bm.verts.new((math.cos(b)*r,math.sin(b)*r,0)),bm.verts.new((0,0,H))]);f.material_index=1
        z=.09*H
        while z<H*.985:
            u=z/H;ln=(1-u)**.8*H*.235*(1 if u>.12 else .8);n=rn.randint(6,8);a0=rn.random()*6.3
            for i in range(n):
                a=a0+i/n*6.283+rn.uniform(-.25,.25);l=ln*rn.uniform(.75,1.12);d=Vector((math.cos(a),math.sin(a),0));dr=.38*(1-u)+.02;m=max(3,int(l/.13));pp=Vector((0,0,z))
                for q in range(1,m+1):
                    t=q/m;p=d*l*t+Vector((0,0,z-dr*l*t*(1.25-.55*t)+rn.uniform(-.01,.01)));strip(pp,p,.012*(1.2-t),1)
                    sd=Vector((-d.y,d.x,0))
                    for s in(-1,1):
                        tl=l*.42*(1.08-t)+.07;e=p+(d*.75+sd*s).normalized()*tl+Vector((0,0,-tl*.3))
                        c=5;pr=p
                        for y in range(1,c+1):
                            w=p.lerp(e,y/c)
                            for h in range(4):
                                nd=((e-p).normalized()+Vector((rn.uniform(-1,1),rn.uniform(-1,1),rn.uniform(-.5,.9)))*.9).normalized()*.085;strip(w,w+nd,.0105,0,Vector((rn.random(),rn.random(),1)))
                            pr=w
                        if snow and rn.random()<snow:
                            o=Vector((0,0,.028));strip(p+o,e+o*.6,.05+.03*rn.random(),2);strip(p+o*1.5,p.lerp(e,.7)+o*1.3,.035,2)
                    pp=p
            z+=.022*H*(1-u*.55)*rn.uniform(.8,1.2)
        me=bpy.data.meshes.new('f');bm.to_mesh(me);bm.free()
        for m in(G,BK,SN):me.materials.append(m)
        o=bpy.data.objects.new('f',me);S.collection.objects.link(o);o.parent=root;print('면',len(me.polygons));return o
    for v,(H,sn) in enumerate(((8,.95),(8,.55))):
        o=fir(v+3,H,sn)
        for j,e in enumerate((4,32,62)):shot(f'fir{v}_{j}',0,e,8.8,4.05,512)
        bpy.data.objects.remove(o)
