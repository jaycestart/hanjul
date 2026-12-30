import bpy,sys,glob,os
R=sys.argv[-1]
for a in 'island_tree_02 grass_medium_01 shrub_02 boulder_01 moon_rock_01 moon_rock_03 rock_07 wooden_crate_01'.split():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=f'{R}/{a}/{a}.gltf')
    print('##',a)
    for o in bpy.data.objects:
        if o.type=='MESH':print('  ',o.name,len(o.data.polygons),[round(v,2) for v in o.dimensions],[m.name for m in o.data.materials])
