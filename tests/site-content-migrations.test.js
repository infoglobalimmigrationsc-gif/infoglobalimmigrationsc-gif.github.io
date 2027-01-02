const test = require('node:test');
const assert = require('node:assert/strict');
const defaults = require('../site-content-defaults');
const { migrateHomepageContent } = require('../site-content-migrations');

test('migrates legacy homepage content with editable hero art and partner logos', () => {
    const legacy = JSON.parse(JSON.stringify(defaults));
    legacy.hero.imageUrl = undefined;
    delete legacy.hero.images;
    legacy.partners.items = legacy.partners.items.filter(partner => partner.name !== 'Edvoy');
    legacy.partners.items.find(partner => partner.name === 'GEDU Global Education').imageUrl = '';

    const migrated = migrateHomepageContent(legacy, defaults);
    assert.equal(migrated.hero.imageUrl, 'IMAGES.webp');
    assert.deepEqual(migrated.hero.images, [{ imageUrl: 'IMAGES.webp' }]);
    assert.deepEqual(migrated.partners.items.slice(0, 2).map(partner => partner.name), ['Edvoy', 'GEDU Global Education']);
    assert.equal(migrated.partners.items.find(partner => partner.name === 'Edvoy').description.includes('750+'), true);
    assert.equal(migrated.partners.items.find(partner => partner.name === 'GEDU Global Education').imageUrl, 'assets/gedu-logo.png');
    assert.equal(legacy.partners.items.some(partner => partner.name === 'Edvoy'), false);
});

test('adds default contact details to content saved before contact editing', () => {
    const legacy = JSON.parse(JSON.stringify(defaults));
    delete legacy.contact;

    const migrated = migrateHomepageContent(legacy, defaults);

    assert.equal(migrated.contact.officeTitle, 'Our Head Office');
    assert.ok(migrated.contact.emails.some(entry => entry.email === 'admission.team@globalimmigrationsclr.com'));
    assert.equal(migrated.contact.hours.length, 6);
});

test('preserves a custom legacy hero image when adding slideshow content', () => {
    const legacy = JSON.parse(JSON.stringify(defaults));
    legacy.hero.imageUrl = 'assets/custom-hero.webp';
    delete legacy.hero.images;

    const migrated = migrateHomepageContent(legacy, defaults);

    assert.deepEqual(migrated.hero.images, [{ imageUrl: 'assets/custom-hero.webp' }]);
});
