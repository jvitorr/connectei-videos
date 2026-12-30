"""Preserva o áudio original e a sequência inicial do vídeo de 29 s."""
import av
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parent)
orig=Path('Sunshine-MQP-Bege-Prateleira.mp4')
dest=Path('renders')/orig.name
with av.open(str(orig)) as a, av.open('renders/fecho.mp4') as b:
    v,w=a.streams.video[0],b.streams.video[0]
    assert v.time_base==w.time_base and v.time_base.denominator==24000
    assert v.codec_context.extradata==w.codec_context.extradata,(v.codec_context.extradata.hex(),w.codec_context.extradata.hex())
    assert v.frames==696 and w.frames==336
    with av.open(str(dest),'w',format='mp4',options={'movflags':'+faststart','video_track_timescale':'24000','movie_timescale':'48000'}) as out:
        streams={}
        for st in a.streams:
            stream=out.add_stream_from_template(st)
            stream.time_base=st.time_base
            streams[st.type]=stream
        it=(p for p in b.demux(video=0) if p.dts is not None)
        n=0
        for p in a.demux():
            if p.dts is None:continue
            if p.stream.type=='video':
                if n>=360:
                    p=next(it)
                    p.dts+=360000
                    p.pts+=360000
                n+=1
            p.stream=streams[p.stream.type]
            out.mux(p)
        assert n==696 and next(it,None) is None
print(dest)
