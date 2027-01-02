function invalid(field, reason) {
    const error = new Error(`${field} ${reason}`);
    error.statusCode = 400;
    throw error;
}

function text(value, field, maxLength) {
    if (typeof value !== 'string') invalid(field, 'must be text');
    const result = value.trim();
    if (result.length > maxLength) invalid(field, `must be ${maxLength} characters or fewer`);
    return result;
}

function safeUrl(value, field) {
    const result = text(value, field, 2048);
    if (!result) return '';
    if (result.startsWith('//') || result.includes('\\') || /[\u0000-\u001f]/.test(result)) {
        invalid(field, 'must be a safe web URL or local path');
    }

    if (/^[a-z][a-z\d+.-]*:/i.test(result)) {
        let parsed;
        try {
            parsed = new URL(result);
        } catch (error) {
            invalid(field, 'must be a valid URL');
        }
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            invalid(field, 'must use HTTP or HTTPS');
        }
    }

    return result;
}

function email(value, field) {
    const result = text(value, field, 180);
    if (!result) return '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) invalid(field, 'must be a valid email address');
    return result;
}

function object(value, field) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(field, 'must be an object');
    return value;
}

function stringList(value, field, maxItems, maxLength) {
    if (!Array.isArray(value) || value.length > maxItems) invalid(field, `must be a list of at most ${maxItems} items`);
    return value.map((item, index) => text(item, `${field}[${index}]`, maxLength));
}

function rows(value, field, maxItems, schema) {
    if (!Array.isArray(value) || value.length > maxItems) invalid(field, `must be a list of at most ${maxItems} items`);
    return value.map((entry, index) => {
        const row = object(entry, `${field}[${index}]`);
        const normalized = {};
        for (const [key, config] of Object.entries(schema)) {
            const name = `${field}[${index}].${key}`;
            if (config.optional && row[key] === undefined) {
                normalized[key] = '';
                continue;
            }
            if (config.type === 'url') normalized[key] = safeUrl(row[key], name);
            else if (config.type === 'email') normalized[key] = email(row[key], name);
            else if (config.type === 'list') normalized[key] = stringList(row[key], name, config.maxItems, config.maxLength);
            else normalized[key] = text(row[key], name, config.maxLength);
        }
        return normalized;
    });
}

function group(value, field, schema) {
    const source = object(value, field);
    const result = {};
    for (const [key, config] of Object.entries(schema)) {
        const name = `${field}.${key}`;
        if (config.optional && source[key] === undefined) {
            result[key] = '';
            continue;
        }
        if (config.type === 'url') result[key] = safeUrl(source[key], name);
        else if (config.type === 'list') result[key] = stringList(source[key], name, config.maxItems, config.maxLength);
        else result[key] = text(source[key], name, config.maxLength);
    }
    return result;
}

function normalizeSiteContent(input) {
    const source = object(input, 'content');
    const content = {
        booking: group(source.booking, 'booking', {
            freeUrl: { type: 'url', maxLength: 2048 },
            paidUrl: { type: 'url', maxLength: 2048 }
        }),
        hero: {
            ...group(source.hero, 'hero', {
                eyebrow: { maxLength: 140 },
                title: { maxLength: 240 },
                description: { maxLength: 600 },
                imageUrl: { type: 'url', maxLength: 2048, optional: true },
                applicationLabel: { maxLength: 80 },
                freeAppointmentLabel: { maxLength: 80 },
                paidAppointmentLabel: { maxLength: 80 }
            }),
            images: rows(source.hero.images === undefined ? [] : source.hero.images, 'hero.images', 3, {
                imageUrl: { type: 'url', maxLength: 2048, optional: true }
            })
        },
        stats: rows(source.stats, 'stats', 8, {
            value: { maxLength: 32 },
            label: { maxLength: 100 }
        }),
        about: group(source.about, 'about', {
            title: { maxLength: 180 },
            paragraphs: { type: 'list', maxItems: 8, maxLength: 1000 },
            imageUrl: { type: 'url', maxLength: 2048 },
            videoUrl: { type: 'url', maxLength: 2048, optional: true },
            imageAlt: { maxLength: 240 }
        }),
        news: rows(source.news, 'news', 30, {
            date: { maxLength: 40 },
            category: { maxLength: 80 },
            title: { maxLength: 300 },
            url: { type: 'url', maxLength: 2048 }
        }),
        services: rows(source.services, 'services', 30, {
            title: { maxLength: 160 },
            description: { maxLength: 700 },
            icon: { maxLength: 80 }
        }),
        destinations: {
            ...group(source.destinations, 'destinations', {
                title: { maxLength: 180 },
                description: { maxLength: 800 },
                disclaimer: { maxLength: 800 }
            }),
            countries: rows(source.destinations && source.destinations.countries, 'destinations.countries', 150, {
                name: { maxLength: 100 },
                flag: { maxLength: 20 },
                continent: { maxLength: 60 },
                visaTypes: { type: 'list', maxItems: 10, maxLength: 40 },
                note: { maxLength: 300 }
            })
        },
        partners: {
            ...group(source.partners, 'partners', {
                title: { maxLength: 180 },
                description: { maxLength: 800 }
            }),
            items: rows(source.partners && source.partners.items, 'partners.items', 100, {
                name: { maxLength: 180 },
                category: { maxLength: 100 },
                description: { maxLength: 500 },
                url: { type: 'url', maxLength: 2048 },
                imageUrl: { type: 'url', maxLength: 2048, optional: true }
            }),
            partnerships: rows(source.partners && source.partners.partnerships, 'partners.partnerships', 40, {
                name: { maxLength: 180 },
                location: { maxLength: 160 },
                description: { maxLength: 1000 },
                offer: { maxLength: 400 },
                url: { type: 'url', maxLength: 2048 }
            }),
            universities: rows(source.partners && source.partners.universities, 'partners.universities', 100, {
                name: { maxLength: 180 },
                country: { maxLength: 100 },
                imageUrl: { type: 'url', maxLength: 2048, optional: true }
            })
        },
        process: {
            ...group(source.process, 'process', {
                title: { maxLength: 180 },
                description: { maxLength: 600 }
            }),
            steps: rows(source.process && source.process.steps, 'process.steps', 8, {
                title: { maxLength: 160 },
                description: { maxLength: 600 }
            })
        },
        newsletter: group(source.newsletter, 'newsletter', {
            title: { maxLength: 180 },
            description: { maxLength: 600 },
            privacy: { maxLength: 400 }
        }),
        fraud: group(source.fraud, 'fraud', {
            title: { maxLength: 180 },
            description: { maxLength: 800 },
            disclaimer: { maxLength: 800 }
        }),
        founder: group(source.founder, 'founder', {
            name: { maxLength: 120 },
            role: { maxLength: 120 },
            imageUrl: { type: 'url', maxLength: 2048 },
            paragraphs: { type: 'list', maxItems: 8, maxLength: 1000 }
        }),
        stories: rows(source.stories, 'stories', 30, {
            quote: { maxLength: 1500 },
            name: { maxLength: 120 },
            detail: { maxLength: 240 },
            imageUrl: { type: 'url', maxLength: 2048, optional: true }
        }),
        team: rows(source.team, 'team', 50, {
            name: { maxLength: 120 },
            role: { maxLength: 180 },
            description: { maxLength: 600 },
            imageUrl: { type: 'url', maxLength: 2048, optional: true }
        }),
        contact: {
            ...group(source.contact, 'contact', {
                title: { maxLength: 180 },
                description: { maxLength: 600 },
                officeTitle: { maxLength: 120 },
                address: { maxLength: 300 },
                hoursTitle: { maxLength: 120 },
                officeLabel: { maxLength: 80 },
                officeUrl: { type: 'url', maxLength: 2048 },
                whatsappLabel: { maxLength: 80 },
                whatsappUrl: { type: 'url', maxLength: 2048 }
            }),
            phones: stringList(source.contact && source.contact.phones, 'contact.phones', 8, 40),
            emails: rows(source.contact && source.contact.emails, 'contact.emails', 12, {
                email: { type: 'email', maxLength: 180 },
                label: { maxLength: 80 }
            }),
            hours: rows(source.contact && source.contact.hours, 'contact.hours', 10, {
                day: { maxLength: 40 },
                time: { maxLength: 80 }
            })
        }
    };

    const byteLength = Buffer.byteLength(JSON.stringify(content), 'utf8');
    if (byteLength > 1024 * 1024) invalid('content', 'must be no larger than 1 MB');
    return content;
}

module.exports = { normalizeSiteContent };
