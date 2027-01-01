"""Run with python3 Tests/book-native.py ../word-cache/tests/book-route.py from native root."""
import hashlib, subprocess, sys, tempfile
from pathlib import Path
tmp=tempfile.TemporaryDirectory()
root=Path(tmp.name)
src=root/'main.swift'
src.write_text("""
import Foundation
let text = String(decoding: FileHandle.standardInput.readDataToEndOfFile(), as: UTF8.self)
print(try BookFiles.process(root: URL(fileURLWithPath: CommandLine.arguments[1]),
    revision: CommandLine.arguments[2], json: text, write: CommandLine.arguments[3]=="True"))
""")
binary=root/'bridge'
subprocess.run(['swiftc','Sources/BookFiles.swift',src,'-o',binary],check=True)
def bridge(kind,data,*args):
    if kind=='bookDigest':
        return hashlib.sha256(data['text'].encode()).hexdigest()
    assert kind=='bookFiles'
    return subprocess.check_output([binary,root,data['revision'],str(data['write'])],input=data['text'].encode()).decode()
def setup(page):
    page.expose_function('bookBridge',bridge)
    page.add_init_script("""Object.defineProperty(window,'indexedDB',{value:undefined})
      Object.defineProperty(crypto,'subtle',{value:undefined})
      addEventListener('DOMContentLoaded',()=>{
        BookReview.nativeFiles=()=>true
        NB.call=window.bookBridge
      })""")
scenario=Path(sys.argv[1]).read_text().replace("Path('dist')","Path('Resources/web')").replace('    page.goto(', '    setup(page)\n    page.goto(',1)
exec(scenario)
assert len(list(root.glob('*.json')))==1
