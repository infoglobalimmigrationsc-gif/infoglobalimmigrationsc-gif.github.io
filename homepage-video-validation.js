function detectVideoMimeType(buffer) {
    if (!Buffer.isBuffer(buffer)) return '';
    if (buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp') {
        return 'video/mp4';
    }
    if (buffer.length >= 4 && buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
        return 'video/webm';
    }
    return '';
}

module.exports = { detectVideoMimeType };
