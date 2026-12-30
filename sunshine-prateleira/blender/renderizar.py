"""Gera as bases de câmera e a camada da embalagem nos tempos da montagem."""
from pathlib import Path
import bpy

root = Path(__file__).resolve().parents[1] / 'renders'
scene = bpy.context.scene
scene.render.use_persistent_data = True
scene.cycles.device = 'CPU'
for image in bpy.data.images:
    if image.source == 'FILE' and image.filepath:
        assert image.packed_file and image.packed_file.size, image.name


def frame(folder, index, time, scale, samples):
    ext = 'png' if folder == 'quadros' else 'jpg'
    dst = root / folder / f'{index:03d}.{ext}'
    if dst.exists():
        return
    scene.frame_set(1 + int(time), subframe=time % 1)
    scene.cycles.samples = samples
    scene.render.resolution_percentage = scale
    scene.render.filepath = str(dst)
    bpy.ops.render.render(write_still=True)


if Path(bpy.data.filepath).stem == 'Embalagem':
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.quality = 98
    scene.cycles.use_denoising = True
    for k in range(0, 33, 4):
        frame('giros', k, k, 86, 7)
    for k in range(33, 57):
        frame('giros', k, k, 72, 5)
    for k in range(58, 67, 2):
        frame('giros', k, k, 85, 6)
    for k in range(67, 99):
        frame('giros', k, k, 76, 5)
    for k in (*range(32, 56), *range(66, 98)):
        frame('intermedios', k, k + .5, 72 if k < 56 else 76, 5)
else:
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.compression = 30
    scene.cycles.max_bounces = 0
    scene.cycles.use_denoising = False
    scene.cycles.use_animated_seed = False
    scene.cycles.use_adaptive_sampling = False
    box = bpy.data.objects['01 • Caixa giratória']
    lid = bpy.data.objects['Tampa']
    for obj in scene.objects:
        if obj.parent not in (box, lid) and obj not in (box, scene.camera):
            obj.hide_render = True
    for k in range(72, 221):
        if k < 120:
            t = 32 + (k - 72) / 2
        elif k < 156:
            t = 56 + (k - 120) / 3.6
        else:
            t = 66 + (k - 156) / 2
        frame('quadros', k, t, 100, 6 if k < 185 else 8)
    frame('quadros', 287, 131, 100, 8)
