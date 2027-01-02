const test = require('node:test');
const assert = require('node:assert/strict');
const { detectVideoMimeType } = require('../homepage-video-validation');

test('detects MP4 and WebM video files from their signatures', () => {
    const mp4 = Buffer.concat([Buffer.from([0x00, 0x00, 0x00, 0x20]), Buffer.from('ftypisom', 'ascii'), Buffer.alloc(4)]);
    const webm = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81]);

    assert.equal(detectVideoMimeType(mp4), 'video/mp4');
    assert.equal(detectVideoMimeType(webm), 'video/webm');
});

test('rejects non-video, malformed, and non-buffer uploads', () => {
    assert.equal(detectVideoMimeType(Buffer.from('this is not a video')), '');
    assert.equal(detectVideoMimeType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), '');
    assert.equal(detectVideoMimeType(Buffer.alloc(3)), '');
    assert.equal(detectVideoMimeType('video/mp4'), '');
});
