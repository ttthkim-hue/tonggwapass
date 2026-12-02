#!/usr/bin/env python3
"""Render a seamless 4s (96f @ 24fps) luxury dark-cinema looping hero video for TonggwaPass
using Blender 5.2 Cycles CPU ONLY (keeping GPU 1 completely untouched) and encode via FFmpeg.

Outputs:
  - public/hero-cinema.mp4          (1280x720, 24fps, H.264 yuv420p, crf 20, +faststart, muted)
  - public/hero-cinema-poster.webp  (crisp first-frame poster)
  - deliverables/qa_screenshots_v2/hero_video_contact_sheet.jpg (4x2 timestamped QA sheet)
"""
from __future__ import annotations

import argparse
import math
import shutil
import subprocess
import sys
import time
from pathlib import Path

import bpy
import bmesh
from mathutils import Euler, Vector

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_DIR = ROOT / "public"
QA_DIR = ROOT / "deliverables" / "qa_screenshots_v2"
FRAMES_DIR = Path(
    r"C:\Users\ttthk\.gemini\antigravity\brain\2c50de86-13f7-40a1-a32d-ff910b752767\scratch\tonggwapass_hero_frames"
)

NUM_FRAMES = 96
FPS = 24


def srgb_to_linear(hex_col: str) -> tuple[float, float, float]:
    h = hex_col.lstrip("#")
    vals = [int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in vals)


def find_media_tool(name: str) -> str:
    hit = shutil.which(name)
    if hit:
        return hit
    winget_root = Path.home() / "AppData" / "Local" / "Microsoft" / "WinGet" / "Packages"
    if winget_root.is_dir():
        matches = sorted(winget_root.glob(f"**/{name}.exe"))
        if matches:
            return str(matches[0])
    raise FileNotFoundError(f"{name}.exe not found")


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_bsdf_input(bsdf: bpy.types.Node, names: list[str], value) -> None:
    for n in names:
        if n in bsdf.inputs:
            bsdf.inputs[n].default_value = value
            return


def make_principled(
    name: str,
    hex_col: str,
    roughness: float = 0.3,
    metallic: float = 0.0,
    transmission: float = 0.0,
    ior: float = 1.5,
    coat: float = 0.0,
    emission_hex: str | None = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    lin = srgb_to_linear(hex_col)
    set_bsdf_input(bsdf, ["Base Color"], (*lin, 1.0))
    set_bsdf_input(bsdf, ["Roughness"], roughness)
    set_bsdf_input(bsdf, ["Metallic"], metallic)
    set_bsdf_input(bsdf, ["Transmission Weight", "Transmission"], transmission)
    set_bsdf_input(bsdf, ["IOR"], ior)
    set_bsdf_input(bsdf, ["Coat Weight", "Clearcoat"], coat)
    if emission_hex and emission_strength > 0:
        elin = srgb_to_linear(emission_hex)
        set_bsdf_input(bsdf, ["Emission Color", "Emission"], (*elin, 1.0))
        set_bsdf_input(bsdf, ["Emission Strength"], emission_strength)
    return mat


def make_emissive_transparent(name: str, hex_col: str, strength: float, opacity: float) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    mix = nt.nodes.new("ShaderNodeMixShader")
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    emit = nt.nodes.new("ShaderNodeEmission")
    lin = srgb_to_linear(hex_col)
    emit.inputs["Color"].default_value = (*lin, 1.0)
    emit.inputs["Strength"].default_value = strength
    mix.inputs["Fac"].default_value = opacity
    nt.links.new(transp.outputs["BSDF"], mix.inputs[1])
    nt.links.new(emit.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def set_smooth(obj: bpy.types.Object) -> None:
    mesh = obj.data
    if hasattr(mesh, "polygons"):
        for p in mesh.polygons:
            p.use_smooth = True


def add_bevel(obj: bpy.types.Object, width: float, segments: int = 4) -> None:
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(32)


def build_studio_floor(collection: bpy.types.Collection) -> None:
    # Dark obsidian brushed-glass architectural plinth with crisp reflections
    mesh = bpy.data.meshes.new("ObsidianPlinthMesh")
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=2, y_segments=2, size=10.0)
    bm.to_mesh(mesh)
    bm.free()
    floor = bpy.data.objects.new("ObsidianPlinth", mesh)
    collection.objects.link(floor)
    floor.location = (0.0, 0.0, 0.0)
    floor.data.materials.append(
        make_principled("ObsidianGlassFloor", hex_col="040914", roughness=0.09, metallic=0.22, coat=0.6)
    )


def build_serum_bottle(collection: bpy.types.Collection, origin: Vector) -> bpy.types.Object:
    root = bpy.data.objects.new("SerumBottleGroup", None)
    root.location = origin
    collection.objects.link(root)

    # 1. Sandblasted Frosted Glass Bottle (velvet matte refraction, zero plastic coat!)
    profile = [
        (0.000, 0.000),
        (0.050, 0.000),
        (0.058, 0.007),
        (0.058, 0.145),
        (0.056, 0.165),
        (0.042, 0.184),
        (0.024, 0.195),
        (0.024, 0.214),
        (0.018, 0.214),
        (0.018, 0.186),
        (0.046, 0.156),
        (0.046, 0.018),
        (0.000, 0.018),
    ]
    mesh = bpy.data.meshes.new("BottleGlassMesh")
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0.0, z)) for r, z in profile]
    edges = [bm.edges.new((verts[i], verts[i + 1])) for i in range(len(verts) - 1)]
    bmesh.ops.spin(
        bm,
        geom=verts + edges,
        cent=(0.0, 0.0, 0.0),
        axis=(0.0, 0.0, 1.0),
        angle=math.tau,
        steps=64,
        use_merge=True,
    )
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0002)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    bottle = bpy.data.objects.new("FrostedBottle", mesh)
    collection.objects.link(bottle)
    bottle.parent = root
    set_smooth(bottle)
    bottle.data.materials.append(
        make_principled("VelvetFrostedGlass", hex_col="B8C7DC", roughness=0.34, transmission=0.92, ior=1.50, coat=0.0)
    )

    # 2. Inner translucent glass pipette tube visible subtly through frosted glass
    pip_mesh = bpy.data.meshes.new("PipetteTubeMesh")
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=32, radius1=0.0055, radius2=0.007, depth=0.165
    )
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0.0, 0.0, 0.115))
    bm.to_mesh(pip_mesh)
    bm.free()
    pip = bpy.data.objects.new("InnerPipetteTube", pip_mesh)
    collection.objects.link(pip)
    pip.parent = root
    set_smooth(pip)
    pip.data.materials.append(
        make_principled("InnerPipetteGlass", hex_col="93B4E8", roughness=0.08, transmission=0.85, ior=1.52)
    )

    # 3. Brushed Anodized Titanium-Silver Collar with fine precision chamfer
    col_mesh = bpy.data.meshes.new("BottleCollarMesh")
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=64, radius1=0.027, radius2=0.027, depth=0.040
    )
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0.0, 0.0, 0.214))
    bm.to_mesh(col_mesh)
    bm.free()
    collar = bpy.data.objects.new("AnodizedCollar", col_mesh)
    collection.objects.link(collar)
    collar.parent = root
    set_smooth(collar)
    add_bevel(collar, 0.0022, 3)
    collar.data.materials.append(
        make_principled("BrushedAnodizedSilver", hex_col="9BA8BA", roughness=0.28, metallic=0.95)
    )

    # 4. Matte Obsidian Silicone Dropper Bulb
    bulb_profile = [
        (0.000, 0.234),
        (0.017, 0.234),
        (0.017, 0.275),
        (0.014, 0.295),
        (0.008, 0.306),
        (0.000, 0.309),
    ]
    bulb_mesh = bpy.data.meshes.new("DropperBulbMesh")
    bm = bmesh.new()
    bverts = [bm.verts.new((r, 0.0, z)) for r, z in bulb_profile]
    bedges = [bm.edges.new((bverts[i], bverts[i + 1])) for i in range(len(bverts) - 1)]
    bmesh.ops.spin(
        bm,
        geom=bverts + bedges,
        cent=(0.0, 0.0, 0.0),
        axis=(0.0, 0.0, 1.0),
        angle=math.tau,
        steps=48,
        use_merge=True,
    )
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0002)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(bulb_mesh)
    bm.free()
    bulb = bpy.data.objects.new("DropperBulb", bulb_mesh)
    collection.objects.link(bulb)
    bulb.parent = root
    set_smooth(bulb)
    bulb.data.materials.append(
        make_principled("MatteObsidianSilicone", hex_col="111620", roughness=0.52, metallic=0.02)
    )

    return root


def build_packaging_box(collection: bpy.types.Collection, origin: Vector) -> bpy.types.Object:
    mesh = bpy.data.meshes.new("CosmeticBoxMesh")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, verts=bm.verts, vec=(0.145, 0.135, 0.365))
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0.0, 0.0, 0.1825))
    bm.to_mesh(mesh)
    bm.free()

    box = bpy.data.objects.new("LuxuryPackagingBox", mesh)
    collection.objects.link(box)
    box.location = origin
    # Classic 3/4 architectural angle so two perpendicular faces catch distinct light/shadow planes
    box.rotation_euler = Euler((0.0, 0.0, math.radians(-30.0)), "XYZ")
    add_bevel(box, 0.0036, 4)
    set_smooth(box)
    box.data.materials.append(
        make_principled("WarmIvoryCardstock", hex_col="DDD9D0", roughness=0.62, metallic=0.0, coat=0.05)
    )
    return box


def build_cobalt_prism(collection: bpy.types.Collection, origin: Vector) -> bpy.types.Object:
    mesh = bpy.data.meshes.new("CobaltPrismMesh")
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=3, radius1=0.092, radius2=0.092, depth=0.265
    )
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0.0, 0.0, 0.1325))
    bm.to_mesh(mesh)
    bm.free()

    prism = bpy.data.objects.new("CobaltOpticalPrism", mesh)
    collection.objects.link(prism)
    prism.location = origin
    prism.rotation_euler = Euler((0.0, 0.0, math.radians(18.0)), "XYZ")
    add_bevel(prism, 0.004, 4)
    set_smooth(prism)
    prism.data.materials.append(
        make_principled(
            "CobaltOpticalCrystal",
            hex_col="1E40AF",
            roughness=0.03,
            transmission=0.92,
            ior=1.64,
            coat=1.0,
            emission_hex="1D4ED8",
            emission_strength=0.65,
        )
    )
    return prism


def make_hairline_ring(
    collection: bpy.types.Collection, name: str, radius: float, tube: float, hex_col: str, strength: float, opacity: float
) -> bpy.types.Object:
    curve = bpy.data.curves.new(f"{name}Curve", type="CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = tube
    curve.bevel_resolution = 4
    spline = curve.splines.new("POLY")
    segs = 96
    spline.points.add(segs - 1)
    for i in range(segs):
        a = (i / segs) * math.tau
        spline.points[i].co = (radius * math.cos(a), radius * math.sin(a), 0.0, 1.0)
    spline.use_cyclic_u = True
    obj = bpy.data.objects.new(name, curve)
    collection.objects.link(obj)
    obj.data.materials.append(make_emissive_transparent(f"{name}Mat", hex_col, strength=strength, opacity=opacity))
    return obj


def build_caustic_floor_streaks(collection: bpy.types.Collection, prism_origin: Vector) -> bpy.types.Object:
    # Photorealistic soft-feathered Cycles optical spot beams grazing the dark glass floor from the cobalt prism
    group = bpy.data.objects.new("CausticLightsGroup", None)
    group.location = (prism_origin.x, prism_origin.y, 0.0)
    collection.objects.link(group)

    spots = [
        ("CausticBeamLeft", (0.04, -0.05, 0.14), (-0.42, -0.22, 0.0), 85.0, 22.0, 0.85, "3B82F6"),
        ("CausticBeamFront", (0.02, -0.06, 0.12), (-0.18, -0.45, 0.0), 60.0, 18.0, 0.90, "60A5FA"),
        ("CausticBeamRight", (0.06, 0.02, 0.14), (0.35, -0.26, 0.0), 75.0, 24.0, 0.85, "2563EB"),
    ]
    for name, rel_loc, rel_aim, energy, deg, blend, col in spots:
        sdata = bpy.data.lights.new(name, type="SPOT")
        sdata.energy = energy
        sdata.spot_size = math.radians(deg)
        sdata.spot_blend = blend
        sdata.shadow_soft_size = 0.04
        sdata.color = srgb_to_linear(col)
        sobj = bpy.data.objects.new(name, sdata)
        collection.objects.link(sobj)
        sobj.parent = group
        sobj.location = rel_loc
        sobj.rotation_euler = (Vector(rel_aim) - Vector(rel_loc)).to_track_quat("-Z", "Y").to_euler()

    return group


def setup_world_and_lights(collection: bpy.types.Collection, target: Vector) -> tuple[bpy.types.Object, bpy.types.Object]:
    scene = bpy.context.scene
    world = bpy.data.worlds.new("TonggwaObsidianWorld")
    scene.world = world
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (*srgb_to_linear("040B18"), 1.0)
    bg.inputs["Strength"].default_value = 0.55
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    def add_area(name: str, loc: tuple[float, float, float], aim: Vector, energy: float, size_x: float, size_y: float, hex_col: str) -> bpy.types.Object:
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.shape = "RECTANGLE"
        ldata.size = size_x
        ldata.size_y = size_y
        ldata.energy = energy
        ldata.color = srgb_to_linear(hex_col)
        lobj = bpy.data.objects.new(name, ldata)
        collection.objects.link(lobj)
        lobj.location = loc
        lobj.rotation_euler = (aim - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        return lobj

    # Directional right-side raking softbox key (keeps crisp 2-tone architectural shadow sculpting across ALL 96 frames)
    key_light = add_area("RightStudioSoftbox", (1.42, -0.26, 0.80), target, energy=44.0, size_x=0.36, size_y=0.92, hex_col="F3F6FC")
    key_light.visible_glossy = False  # Eliminates white rectangle glare blob on obsidian floor
    # Electric cobalt rim edge from back-right (illuminates prism & glass edges)
    cobalt_rim = add_area("CobaltBackRim", (1.35, 0.55, 0.52), target + Vector((0.08, 0.0, -0.02)), energy=125.0, size_x=0.30, size_y=0.75, hex_col="2563EB")
    # Delicate cool rim along the left edge of the frosted bottle only (hidden from glossy floor to keep left obsidian clean!)
    edge_strip = add_area("BottleEdgeStrip", (0.02, 0.35, 0.46), Vector((0.32, -0.04, 0.16)), energy=26.0, size_x=0.14, size_y=0.58, hex_col="93C5FD")
    edge_strip.visible_glossy = False
    cobalt_rim.visible_glossy = False
    # Tight downward spot illuminating the cobalt prism base
    spot_data = bpy.data.lights.new("PrismCausticSpot", type="SPOT")
    spot_data.energy = 155.0
    spot_data.spot_size = math.radians(26)
    spot_data.spot_blend = 0.70
    spot_data.color = srgb_to_linear("3B82F6")
    spot = bpy.data.objects.new("PrismCausticSpot", spot_data)
    collection.objects.link(spot)
    spot.location = (0.72, -0.18, 0.72)
    spot.rotation_euler = (Vector((0.70, 0.04, 0.06)) - spot.location).to_track_quat("-Z", "Y").to_euler()
    spot.visible_glossy = False

    return key_light, cobalt_rim


def setup_camera(collection: bpy.types.Collection) -> bpy.types.Object:
    cam_data = bpy.data.cameras.new("CinemaHeroCam")
    cam_data.lens = 58.0
    cam_data.dof.use_dof = True
    cam_data.dof.focus_distance = 1.98
    cam_data.dof.aperture_fstop = 4.5
    cam = bpy.data.objects.new("CinemaHeroCam", cam_data)
    collection.objects.link(cam)
    # Camera placed cleanly so the entire triad (bottle + box + cobalt prism) sits in the right 52% of frame
    cam.location = (0.14, -1.96, 0.29)
    aim_pt = Vector((0.26, 0.02, 0.175))
    cam.rotation_euler = (aim_pt - cam.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam
    return cam


def configure_cycles_cpu(scene: bpy.types.Scene, samples: int, res_x: int, res_y: int) -> None:
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"  # STRICTLY isolate GPU 1!
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.035
    scene.cycles.use_denoising = True
    if hasattr(scene.cycles, "denoiser"):
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 6
    scene.cycles.transparent_max_bounces = 4
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False

    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.use_persistent_data = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = NUM_FRAMES

    try:
        scene.view_settings.view_transform = "AgX"
        scene.view_settings.look = "AgX - Medium High Contrast"
        scene.view_settings.exposure = 0.10
    except TypeError:
        scene.view_settings.view_transform = "Standard"


def animate_frame(
    frame_idx: int,
    cam: bpy.types.Object,
    scan_ring: bpy.types.Object,
    caustics: bpy.types.Object,
    prism: bpy.types.Object,
    key_light: bpy.types.Object,
    cobalt_rim: bpy.types.Object,
    center: Vector,
) -> None:
    # Exact mathematical loop: state(0) == state(NUM_FRAMES)
    t = (frame_idx - 1) / NUM_FRAMES
    theta = t * math.tau

    # 1. Silky subtle studio parallax orbit (refined slow drift, generous right margin)
    cam.location = (
        0.15 + 0.032 * math.sin(theta),
        -2.02 + 0.022 * math.cos(theta),
        0.29 + 0.008 * math.sin(theta),
    )
    aim_pt = Vector((0.27, 0.02, 0.175))
    cam.rotation_euler = (aim_pt - cam.location).to_track_quat("-Z", "Y").to_euler()

    # 2. Delicate tilted cobalt compliance orbital hairline ring gliding gracefully around the triad
    scan_ring.location.z = 0.18 + 0.075 * math.sin(theta)
    scan_ring.rotation_euler = Euler((math.radians(15.0), math.radians(-10.0), theta), "XYZ")

    # 3. Subtle prism breathing rotation & caustic floor light shimmer
    prism.rotation_euler = Euler((0.0, 0.0, math.radians(18.0) + math.radians(5.0) * math.sin(theta)), "XYZ")
    caustics.rotation_euler = Euler((0.0, 0.0, math.radians(4.0) * math.sin(theta)), "XYZ")

    # 4. Refined breathing raking studio lights (preserves 2-tone sculptural shadow on box across entire loop!)
    key_light.location = (
        1.42 + 0.08 * math.sin(theta),
        -0.26 + 0.10 * math.cos(theta),
        0.80,
    )
    key_light.rotation_euler = (center - key_light.location).to_track_quat("-Z", "Y").to_euler()

    cobalt_rim.location = (
        1.35 + 0.16 * math.cos(theta),
        0.55 + 0.16 * math.sin(theta),
        0.52,
    )
    cobalt_rim.rotation_euler = (center + Vector((0.08, 0.0, -0.02)) - cobalt_rim.location).to_track_quat("-Z", "Y").to_euler()


def encode_video_and_qa(ffmpeg: str, frames_dir: Path) -> None:
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)

    out_mp4 = PUBLIC_DIR / "hero-cinema.mp4"
    out_poster = PUBLIC_DIR / "hero-cinema-poster.webp"
    sheet_jpg = QA_DIR / "hero_video_contact_sheet.jpg"

    subprocess.run(
        [
            ffmpeg,
            "-y",
            "-v",
            "error",
            "-framerate",
            str(FPS),
            "-i",
            str(frames_dir / "frame_%04d.png"),
            "-c:v",
            "libx264",
            "-preset",
            "slow",
            "-crf",
            "20",
            "-pix_fmt",
            "yuv420p",
            "-an",
            "-movflags",
            "+faststart",
            str(out_mp4),
        ],
        check=True,
    )

    subprocess.run(
        [
            ffmpeg,
            "-y",
            "-v",
            "error",
            "-i",
            str(frames_dir / "frame_0001.png"),
            "-c:v",
            "libwebp",
            "-quality",
            "86",
            str(out_poster),
        ],
        check=True,
    )

    subprocess.run(
        [
            ffmpeg,
            "-y",
            "-v",
            "error",
            "-i",
            str(out_mp4),
            "-vf",
            "select='not(mod(n,12))',scale=480:270,tile=4x2",
            "-frames:v",
            "1",
            "-q:v",
            "3",
            str(sheet_jpg),
        ],
        check=True,
    )

    print(
        "ENCODED OK:",
        {
            "mp4_bytes": out_mp4.stat().st_size,
            "poster_bytes": out_poster.stat().st_size,
            "sheet_bytes": sheet_jpg.stat().st_size,
        },
    )


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview-only", action="store_true")
    parser.add_argument("--samples", type=int, default=18)
    args = parser.parse_args(argv)

    t0 = time.time()
    clear_scene()
    scene = bpy.context.scene
    col = scene.collection

    # Tightly composed luxury triad sitting cleanly in the right half of frame with balanced right margin
    triad_center = Vector((0.51, 0.02, 0.16))
    build_studio_floor(col)
    build_serum_bottle(col, Vector((0.32, -0.05, 0.0)))
    build_packaging_box(col, Vector((0.51, 0.06, 0.0)))
    prism_origin = Vector((0.70, 0.01, 0.0))
    prism = build_cobalt_prism(col, prism_origin)
    caustics = build_caustic_floor_streaks(col, prism_origin)
    scan_ring = make_hairline_ring(
        col, "ComplianceScanRing", radius=0.29, tube=0.0010, hex_col="60A5FA", strength=4.8, opacity=0.62
    )
    scan_ring.location = (triad_center.x, triad_center.y, 0.18)

    key_light, cobalt_rim = setup_world_and_lights(col, triad_center)
    cam = setup_camera(col)
    configure_cycles_cpu(scene, samples=args.samples, res_x=1280, res_y=720)

    FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)

    if args.preview_only:
        for pf in (1, 49):
            animate_frame(pf, cam, scan_ring, caustics, prism, key_light, cobalt_rim, triad_center)
            preview_path = QA_DIR / f"hero_blender_preview_v3_f{pf:02d}.png"
            scene.render.filepath = str(preview_path)
            bpy.ops.render.render(write_still=True)
            print(f"PREVIEW V3 f{pf:02d} RENDERED -> {preview_path} ({preview_path.stat().st_size} bytes)")
        return

    for f in range(1, NUM_FRAMES + 1):
        animate_frame(f, cam, scan_ring, caustics, prism, key_light, cobalt_rim, triad_center)
        scene.render.filepath = str(FRAMES_DIR / f"frame_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        if f % 12 == 0 or f == 1:
            print(f"Rendered frame {f}/{NUM_FRAMES} ({time.time() - t0:.1f}s elapsed)", flush=True)

    ffmpeg = find_media_tool("ffmpeg")
    encode_video_and_qa(ffmpeg, FRAMES_DIR)
    print(f"TOTAL PIPELINE DONE in {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
