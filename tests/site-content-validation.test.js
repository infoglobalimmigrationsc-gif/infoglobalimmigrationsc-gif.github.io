const test = require('node:test');
const assert = require('node:assert/strict');
const defaults = require('../site-content-defaults');
const destinations = require('../data/destinations.json');
const { normalizeSiteContent } = require('../site-content-validation');

function validContent() {
    const content = JSON.parse(JSON.stringify(defaults));
    content.destinations.countries = destinations;
    return content;
}

test('normalizes the complete homepage content and retains its destination list', () => {
    const content = normalizeSiteContent(validContent());

    assert.equal(content.destinations.countries.length, 66);
    assert.equal(content.partners.items.length, 14);
    assert.equal(content.booking.freeUrl, 'https://calendar.app.google/DdmCJ9WqjYfWvyqU6');
});

test('rejects unsafe booking URLs and external protocols', () => {
    for (const url of ['javascript:alert(1)', 'data:text/html,hi', '//evil.example']) {
        const content = validContent();
        content.booking.freeUrl = url;
        assert.throws(() => normalizeSiteContent(content), /HTTP or HTTPS|safe web URL/);
    }
});

test('rejects an oversized news feed and missing required nested fields', () => {
    const tooManyItems = validContent();
    tooManyItems.news = Array(31).fill({ date: 'Now', category: 'Update', title: 'Update', url: '' });
    assert.throws(() => normalizeSiteContent(tooManyItems), /at most 30 items/);

    const missingBooking = validContent();
    delete missingBooking.booking.paidUrl;
    assert.throws(() => normalizeSiteContent(missingBooking), /must be text/);
});

test('trims editable text and rejects invalid service links', () => {
    const content = validContent();
    content.hero.title = '  A thoughtful next step  ';
    content.partners.items[0].url = 'javascript:alert(1)';

    assert.throws(() => normalizeSiteContent(content), /HTTP or HTTPS/);

    content.partners.items[0].url = 'https://gedu.global/';
    assert.equal(normalizeSiteContent(content).hero.title, 'A thoughtful next step');
});

test('accepts an editable hero image path and rejects unsafe hero image URLs', () => {
    const content = validContent();
    content.hero.imageUrl = 'assets/hero.webp';
    assert.equal(normalizeSiteContent(content).hero.imageUrl, 'assets/hero.webp');

    content.hero.imageUrl = 'javascript:alert(1)';
    assert.throws(() => normalizeSiteContent(content), /HTTP or HTTPS/);
});

test('validates up to three hero slideshow images and their URLs', () => {
    const content = validContent();
    content.hero.images = [
        { imageUrl: 'assets/hero-one.webp' },
        { imageUrl: 'assets/hero-two.webp' },
        { imageUrl: '' }
    ];
    assert.deepEqual(normalizeSiteContent(content).hero.images, content.hero.images);

    content.hero.images[0].imageUrl = 'javascript:alert(1)';
    assert.throws(() => normalizeSiteContent(content), /HTTP or HTTPS/);

    content.hero.images = Array(4).fill({ imageUrl: 'assets/hero.webp' });
    assert.throws(() => normalizeSiteContent(content), /at most 3 items/);
});

test('supports optional university logo uploads and validates their URLs', () => {
    const content = validContent();
    content.partners.universities[0].imageUrl = 'assets/universities/tru.png';
    assert.equal(normalizeSiteContent(content).partners.universities[0].imageUrl, 'assets/universities/tru.png');

    content.partners.universities[0].imageUrl = 'javascript:alert(1)';
    assert.throws(() => normalizeSiteContent(content), /HTTP or HTTPS/);
});

test('accepts an editable about video URL and rejects unsafe video links', () => {
    const content = validContent();
    assert.equal(content.about.videoUrl, 'assets/GISC_Rotating_Globe.mp4');
    assert.equal(normalizeSiteContent(content).about.videoUrl, 'assets/GISC_Rotating_Globe.mp4');

    content.about.videoUrl = 'assets/custom-globe.mp4';
    assert.equal(normalizeSiteContent(content).about.videoUrl, 'assets/custom-globe.mp4');

    content.about.videoUrl = 'javascript:alert(1)';
    assert.throws(() => normalizeSiteContent(content), /HTTP or HTTPS/);

    delete content.about.videoUrl;
    assert.equal(normalizeSiteContent(content).about.videoUrl, '');
});

test('normalizes editable contact details and rejects invalid email addresses', () => {
    const content = validContent();
    content.contact.address = '  Monrovia Liberia  ';
    content.contact.phones.push(' +231770000000 ');
    content.contact.emails.push({ email: '  new.team@globalimmigrationsclr.com ', label: 'New team' });
    content.contact.hours.push({ day: 'Sunday', time: 'Closed' });

    const normalized = normalizeSiteContent(content);
    assert.equal(normalized.contact.address, 'Monrovia Liberia');
    assert.equal(normalized.contact.phones.length, 4);
    assert.equal(normalized.contact.phones[3], '+231770000000');
    assert.equal(normalized.contact.emails.length, 6);
    assert.equal(normalized.contact.emails[5].email, 'new.team@globalimmigrationsclr.com');
    assert.equal(normalized.contact.hours.length, 7);

    content.contact.emails[0].email = 'not-an-email';
    assert.throws(() => normalizeSiteContent(content), /valid email address/);
});

test('accepts existing saved content that predates optional photos', () => {
    const content = validContent();
    delete content.hero.imageUrl;
    delete content.stories[0].imageUrl;
    delete content.team[0].imageUrl;
    delete content.partners.items[0].imageUrl;
    delete content.partners.universities[0].imageUrl;

    const normalized = normalizeSiteContent(content);
    assert.equal(normalized.hero.imageUrl, '');
    assert.equal(normalized.stories[0].imageUrl, '');
    assert.equal(normalized.team[0].imageUrl, '');
    assert.equal(normalized.partners.items[0].imageUrl, '');
    assert.equal(normalized.partners.universities[0].imageUrl, '');
});
