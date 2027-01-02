function migrateHomepageContent(content, defaults) {
    const migrated = JSON.parse(JSON.stringify(content));
    if (!migrated.contact || typeof migrated.contact !== 'object' || Array.isArray(migrated.contact)) {
        migrated.contact = JSON.parse(JSON.stringify(defaults.contact));
    }
    if (migrated.about && typeof migrated.about === 'object' && migrated.about.videoUrl === undefined) {
        migrated.about.videoUrl = defaults.about.videoUrl || '';
    }
    if (!migrated.hero.imageUrl) migrated.hero.imageUrl = defaults.hero.imageUrl;
    if (!Array.isArray(migrated.hero.images) || migrated.hero.images.length === 0) {
        const defaultSlide = defaults.hero.images && defaults.hero.images[0];
        const imageUrl = migrated.hero.imageUrl || (defaultSlide && defaultSlide.imageUrl) || defaults.hero.imageUrl;
        migrated.hero.images = imageUrl ? [{ imageUrl }] : [];
    }

    const seededPartners = defaults.partners.items.filter(partner =>
        ['edvoy', 'gedu global education'].includes(partner.name.toLowerCase())
    );
    seededPartners.forEach(seed => {
        const existing = migrated.partners.items.find(partner =>
            partner.name.trim().toLowerCase() === seed.name.toLowerCase()
        );
        if (!existing) {
            migrated.partners.items.push({ ...seed });
        } else if (!existing.imageUrl) {
            existing.imageUrl = seed.imageUrl;
        }
    });
    const featuredNames = seededPartners.map(partner => partner.name.toLowerCase());
    migrated.partners.items = [
        ...seededPartners.map(seed => migrated.partners.items.find(partner =>
            partner.name.trim().toLowerCase() === seed.name.toLowerCase()
        )),
        ...migrated.partners.items.filter(partner =>
            !featuredNames.includes(partner.name.trim().toLowerCase())
        )
    ];
    return migrated;
}

module.exports = { migrateHomepageContent };
