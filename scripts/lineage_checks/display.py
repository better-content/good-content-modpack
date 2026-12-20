"""Verify Mesa/GLFW before spending time launching Forge on a virtual display."""
import ctypes as c
from pathlib import Path
import sys, tempfile, zipfile

with tempfile.TemporaryDirectory() as tmp:
    jar=Path(sys.argv[1])/'libraries/org/lwjgl/lwjgl-glfw/3.3.1/lwjgl-glfw-3.3.1-natives-linux.jar'
    with zipfile.ZipFile(jar) as archive:
        lib=Path(tmp,'libglfw.so')
        lib.write_bytes(archive.read(next(n for n in archive.namelist() if Path(n).name==lib.name)))
    glfw=c.CDLL(str(lib))
    if not glfw.glfwInit():raise RuntimeError('GLFW initialization failed')
    glfw.glfwWindowHint(0x22002,4);glfw.glfwWindowHint(0x22003,6);glfw.glfwWindowHint(0x22008,0x32001)
    glfw.glfwCreateWindow.restype=c.c_void_p
    window=glfw.glfwCreateWindow(800,600,b'Lineage check',None,None)
    if not window:raise RuntimeError('GLFW window unavailable')
    glfw.glfwMakeContextCurrent(c.c_void_p(window))
    gl=c.CDLL('libGL.so.1');gl.glGetString.restype=c.c_char_p
    print('OpenGL',gl.glGetString(0x1f02),gl.glGetString(0x1f01))
    glfw.glfwDestroyWindow(c.c_void_p(window));glfw.glfwTerminate()
