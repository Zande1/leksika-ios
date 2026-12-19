#import "Kokoro.h"
#include "c-api.h"
#include <math.h>
// Called only on the serial synthesis queue. The model stays warm across sentences.
NSData *LXGenerate(NSString *root, NSString *text, int sid) {
    static const SherpaOnnxOfflineTts *engine;
    if (!engine) {
        SherpaOnnxOfflineTtsConfig c = {0};
        c.model.num_threads = 2;
        c.model.provider = "cpu";
        c.model.kokoro.model = [root stringByAppendingPathComponent:@"model.onnx"].fileSystemRepresentation;
        c.model.kokoro.voices = [root stringByAppendingPathComponent:@"voices.bin"].fileSystemRepresentation;
        c.model.kokoro.tokens = [root stringByAppendingPathComponent:@"tokens.txt"].fileSystemRepresentation;
        c.model.kokoro.data_dir = [root stringByAppendingPathComponent:@"espeak-ng-data"].fileSystemRepresentation;
        c.model.kokoro.length_scale = 1;
        c.max_num_sentences = 1;
        c.silence_scale = 1;
        engine = SherpaOnnxCreateOfflineTts(&c);
    }
    if (!engine) return nil;
    const SherpaOnnxGeneratedAudio *a = SherpaOnnxOfflineTtsGenerate(engine,text.UTF8String,sid,1);
    if (!a) return nil;
    NSMutableData *out = nil;
    if (a->n > 0 && a->samples) {
        uint32_t n = a->n*2, hz=a->sample_rate;
        uint32_t head[]={0x46464952,36+n,0x45564157,0x20746d66,16,65537,hz,hz*2,1048578,0x61746164,n};
        out=[NSMutableData dataWithBytes:head length:44];
        [out setLength:44+n];
        int16_t *pcm=(int16_t *)((uint8_t *)out.mutableBytes+44);
        for (int i=0;i<a->n;i++) pcm[i]=lrintf(fmaxf(-1,fminf(1,a->samples[i]))*32767);
    }
    SherpaOnnxDestroyOfflineTtsGeneratedAudio(a);
    return out;
}
