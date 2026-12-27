#!/usr/bin/env python3
"""Convert Mixamo FBX animations (60 fps, "Without Skin") into R6 motion data for the engine: assets/anim/<Name>.json + index.json.

  pip install --break-system-packages bpy        # Blender as a Python module (only needed to convert, not to render)
  python3 tools/anim_convert.py <dir with .fbx files>

The raw FBX files are NOT committed (Mixamo does not allow redistributing them; the repo is public). Only the retargeted
R6 data below goes into git. Per frame (three.js axes: y up, the character faces +z, its left is +x):
  h  = hip offset from the rest pose, in R6 units (R6 hip height = 2)          3 numbers
  t  = torso (chest) rotation, delta from the rest pose, quaternion x,y,z,w   4
  hd = head rotation relative to the torso, quaternion                       4
  la, ra, ll, rl = arm (shoulder->wrist) / leg (hip->ankle) direction in the torso frame   4 x 3
Also per file: frames, fps, stride (R6 units travelled per loop for in-place walk/run cycles, else 0), travel (root motion distance).
"""
import sys, os, glob, json, math
import bpy
from mathutils import Vector, Quaternion

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'anim')
B = 'mixamorig:'

def q3(q):   # Blender (z up, faces -y) -> three.js (y up, faces +z): basis change (x, y, z) -> (x, z, -y)
    return [q.x, q.z, -q.y, q.w]
def v3(v):
    return [v.x, v.z, -v.y]

def convert(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=path)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    act = arm.animation_data.action; sc = bpy.context.scene
    f0, f1 = int(act.frame_range[0]), int(act.frame_range[1])
    W = arm.matrix_world
    def rest(n): return W @ arm.data.bones[B + n].matrix_local
    def pose(n): return W @ arm.pose.bones[B + n].matrix
    chest_r, head_r = rest('Spine2').to_quaternion(), rest('Head').to_quaternion()
    hips_r = rest('Hips').translation.copy()
    foot_r = (rest('LeftFoot').translation + rest('RightFoot').translation) / 2
    scale = 2.0 / max(1e-6, hips_r.z - foot_r.z + 0.06 * (hips_r.z - foot_r.z))   # R6: hip joints at y=2, ankles ~ at the ground
    fr = {k: [] for k in ('h', 't', 'hd', 'la', 'ra', 'll', 'rl')}
    footz = []
    for f in range(f0, f1 + 1):
        sc.frame_set(f)
        qt = pose('Spine2').to_quaternion() @ chest_r.inverted()
        qh = pose('Head').to_quaternion() @ head_r.inverted()
        qi = qt.inverted()
        hp = (pose('Hips').translation - hips_r) * scale
        fr['h'] += [round(x, 3) for x in v3(hp)]
        fr['t'] += [round(x, 4) for x in q3(qt)]
        fr['hd'] += [round(x, 4) for x in q3(qi @ qh)]
        for key, a, b in (('la', 'LeftArm', 'LeftHand'), ('ra', 'RightArm', 'RightHand'), ('ll', 'LeftUpLeg', 'LeftFoot'), ('rl', 'RightUpLeg', 'RightFoot')):
            d = (pose(b).translation - pose(a).translation); d.normalize(); d = qi @ d
            fr[key] += [round(x, 4) for x in v3(d)]
        lf = pose('LeftFoot').translation - pose('Hips').translation
        footz.append(-lf.y * scale)   # forward (three +z) offset of the left foot from the hips
    n = f1 - f0 + 1
    travel = math.hypot(fr['h'][-3] - fr['h'][0], fr['h'][-1] - fr['h'][2])
    name = os.path.splitext(os.path.basename(path))[0]
    low = name.lower(); cyc = ('walk' in low or 'run' in low) and travel < .3
    stride = round((max(footz) - min(footz)) / (.42 if 'run' in low else .6), 3) if cyc else 0   # relative foot range ~ stance share of the stride
    return name, {'fps': 60, 'frames': n, 'stride': stride, 'travel': round(travel, 3), **fr}

if __name__ == '__main__':
    src = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
    idx = {}
    if os.path.exists(os.path.join(OUT, 'index.json')): idx = json.load(open(os.path.join(OUT, 'index.json')))
    for p in sorted(glob.glob(os.path.join(src, '*.fbx'))):
        name, d = convert(p)
        json.dump(d, open(os.path.join(OUT, name + '.json'), 'w'), separators=(',', ':'))
        idx[name] = {'frames': d['frames'], 'seconds': round(d['frames'] / 60, 2), 'stride': d['stride'], 'travel': d['travel']}
        print(f'{name:28s} {d["frames"] / 60:6.2f}s stride {d["stride"]} travel {d["travel"]}', flush=True)
    json.dump(dict(sorted(idx.items())), open(os.path.join(OUT, 'index.json'), 'w'), indent=1)
