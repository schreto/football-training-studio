# -*- mode: python ; coding: utf-8 -*-
from pathlib import Path


PROJECT_ROOT = Path(SPECPATH)

a = Analysis(
    [str(PROJECT_ROOT / "desktop.py")],
    pathex=[str(PROJECT_ROOT / "src")],
    binaries=[],
    datas=[(str(PROJECT_ROOT / "frontend"), "frontend")],
    hiddenimports=[],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name="FootballTrainingStudio",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=False,
)
coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=False,
    name="FootballTrainingStudio",
)
app = BUNDLE(
    coll,
    name="FootballTrainingStudio.app",
    icon=None,
    bundle_identifier="de.footballtrainingstudio",
    info_plist={
        "CFBundleName": "Football Training Studio",
        "CFBundleDisplayName": "Football Training Studio",
        "CFBundleShortVersionString": "0.2.1",
        "CFBundleVersion": "0.2.1",
        "LSMinimumSystemVersion": "12.0",
        "NSHighResolutionCapable": True,
    },
)
