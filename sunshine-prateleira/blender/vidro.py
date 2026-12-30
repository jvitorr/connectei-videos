"""Máscaras lineares do vidro e da serigrafia para a correção de cor do cenário."""
import bpy as b
from pathlib import Path
R=Path(__file__).resolve().parents[1]/'renders'
s=b.context.scene
s.view_settings.view_transform='Raw'
s.view_settings.look='None'
s.view_settings.exposure=0
s.view_settings.gamma=1
s.render.film_transparent=False
s.world.node_tree.nodes['Background'].inputs[1].default_value=0.
def plano(o):
 mat=o.data.materials[0]
 if mat.name.startswith('Máscara'):return
 nt=mat.node_tree
 emit=nt.nodes.new('ShaderNodeEmission')
 emit.inputs[0].default_value=(1,0,0,1)
 if o.name.startswith('Estampa'):
  tex=next(n for n in nt.nodes if n.type=='TEX_IMAGE')
  mix=nt.nodes.new('ShaderNodeMixRGB');mix.inputs[1].default_value=(1,0,0,1);mix.inputs[2].default_value=(1,1,0,1)
  nt.links.new(tex.outputs[1],mix.inputs[0])
  nt.links.new(mix.outputs[0],emit.inputs[0])
 nt.links.new(emit.outputs[0],nt.nodes['Material Output'].inputs[0])
 mat.name='Máscara '+mat.name
for o in s.objects:
 if o.name.startswith(('Alça','Copo','Estampa')) and o.type in ('MESH','CURVE'):
  plano(o)
 elif o!=s.camera:o.hide_render=True
s.cycles.device='CPU';s.cycles.samples=4;s.cycles.max_bounces=0;s.cycles.use_denoising=False
s.cycles.use_adaptive_sampling=False;s.cycles.use_animated_seed=False
s.render.resolution_percentage=64
s.render.use_persistent_data=True
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.image_settings.compression=22
def shot(f):
 if f<72:return f*4/9
 if f<120:return 32+(f-72)/2
 if f<156:return 56+(f-120)/3.6
 return 66+(f-156)/2
for f in range(185):
 path=R/'mascaras'/('%03d.png'%f)
 if path.exists():continue
 i=shot(f)
 s.frame_set(1+int(i),subframe=i%1)
 s.render.filepath=str(path)
 b.ops.render.render(write_still=True)
