"""Read only first-party code blobs from HEAD. Keep names and locations in memory."""
import re, subprocess, sys
from pathlib import Path

root = Path(__file__).resolve().parents[3]
files = ['Sources/'+s for s in 'Bridge.swift Kokoro.h Kokoro.m KokoroPlayback.swift LeksikaApp.swift Services.swift SpeechTiming.swift Store.swift'.split()]
files += ['Resources/web/'+s for s in 'index.html grammar.html activity.js clinic.js coach.js course-engine.js course-ui.js insights.js placement.js prepositions.js reader.js speaking.js studio.js study.js text-practice.js writing.js'.split()]
pattern = re.compile(r'^\s*(?:(?:private|public|final|static|async|nonisolated|mutating|override)\s+)*(?:function|func|class|struct|enum|protocol|const|let)\s+(\w+)')
index = []
for f in files:
    raw = subprocess.check_output(['git','show','HEAD:'+f],cwd=root)
    for i,line in enumerate(raw.decode().splitlines(),1):
        match = pattern.match(line)
        if match:
            index.append((match[1],f,i))
query = sys.argv[1].casefold() if len(sys.argv)>1 else ''
hits = [x for x in index if query in x[0].casefold()]
print(len(files),'files,',len(index),'declarations,',len(hits),'matches')
for name,f,i in hits[:10]:
    print(f'{f}:{i} {name}')
