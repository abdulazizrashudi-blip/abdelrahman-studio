import bpy,sys,math
from mathutils import Vector
out,res,smp,yaw=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=smp; S.cycles.use_denoising=True
S.cycles.max_bounces=12; S.cycles.transmission_bounces=10; S.cycles.caustics_refractive=False; S.cycles.caustics_reflective=False
S.render.resolution_x=S.render.resolution_y=res; S.render.film_transparent=True; S.cycles.film_transparent_glass=True
S.view_settings.view_transform='Filmic'; S.view_settings.look='Very High Contrast'; S.view_settings.exposure=.15
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
def mat(name,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
orange=mat('orange',Base_Color=(1,.07,.002,1),Roughness=.2,Metallic=.55,Coat_Weight=1,Coat_Roughness=.03,IOR=1.5)
chrome=mat('chrome',Base_Color=(.93,.9,.9,1),Metallic=1,Roughness=.055)
glass=mat('glass',Base_Color=(1,.42,.16,1),Transmission_Weight=1,Roughness=.02,IOR=1.42)
dark=mat('dark',Base_Color=(.012,.008,.014,1),Metallic=.0,Roughness=.14,Coat_Weight=1)
root=bpy.data.objects.new('root',None); S.collection.objects.link(root)
def poly(name,pts,depth,bev,m,y=0,off=0):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=depth/2; c.bevel_depth=bev; c.bevel_resolution=14; c.offset=off
    s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for p,(x,z) in zip(s.points,pts): p.co=(x,z,0,1)
    s.use_cyclic_u=True; o=bpy.data.objects.new(name,c); S.collection.objects.link(o); o.data.materials.append(m)
    o.rotation_euler=(math.pi/2,0,0); o.location.y=y; o.parent=root
    for q in range(1): pass
    return o
# the studio mark, from icon.svg, centred
f=lambda L:[((x-25)/10,(25-y)/10) for x,y in L]
bar=f([(0,46),(18,4),(31,4),(14,46)]); leg=f([(19,46),(33,14),(50,46),(36,46),(32,35),(27,46)])
poly('bar',bar,.5,.36,orange,-.32,-.37); poly('leg',leg,.5,.36,orange,-.32,-.37)
# a chrome skin sandwiched inside each piece
def grow(p,k):
    cx=sum(a for a,_ in p)/len(p); cz=sum(b for _,b in p)/len(p); return p
poly('barC',bar,.62,.13,chrome,.55,-.02); poly('legC',leg,.62,.13,chrome,.55,-.02)
# an orbit of polished metal with glass and chrome beads
bpy.ops.mesh.primitive_torus_add(major_radius=3.25,minor_radius=.05,major_segments=220,minor_segments=24); r=bpy.context.object; r.data.materials.append(chrome); r.rotation_euler=(math.radians(74),math.radians(20),0); r.parent=root
for p in r.data.polygons: p.use_smooth=True
def bead(a,rad,m,R=3.25):
    v=r.rotation_euler.to_matrix()@Vector((math.cos(a)*R,math.sin(a)*R,0))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=rad,segments=72,ring_count=40,location=v); o=bpy.context.object; o.data.materials.append(m); o.parent=root
    for p in o.data.polygons: p.use_smooth=True
bead(math.radians(-38),.42,glass); bead(math.radians(-118),.2,chrome); bead(math.radians(150),.27,orange)
root.rotation_euler=(math.radians(-4),0,math.radians(yaw))
# light: the lagoon itself plus studio strips
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; n=W.node_tree; e=n.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load('/home/claude/render/lagoon.png'); n.links.new(e.outputs[0],n.nodes['Background'].inputs[0]); n.nodes['Background'].inputs[1].default_value=1.0
def area(loc,size,sy,col,pw):
    d=bpy.data.lights.new('a','AREA'); d.shape='RECTANGLE'; d.size=size; d.size_y=sy; d.color=col; d.energy=pw
    o=bpy.data.objects.new('a',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
area((-5,-8,5),.8,8,(1,.95,.9),1100); area((2,-9,7),6,.6,(1,.9,.8),700); area((7,-4,2),.7,8,(1,.62,.36),620); area((0,-3,-7),7,2,(1,.3,.1),260); area((3,7,5),5,3,(1,.45,.2),900); area((-7,4,0),1,8,(.6,.62,1),420)
cam=bpy.data.cameras.new('c'); cam.lens=70; co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); co.location=(0,-16.6,.9); co.rotation_euler=(-co.location).to_track_quat('-Z','Y').to_euler(); S.camera=co
S.render.filepath=out; bpy.ops.render.render(write_still=True)
