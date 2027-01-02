(function () {
    'use strict';

    const API_URL = 'https://gisc-app-production.up.railway.app/api';
    const defaults = window.GISC_SITE_DEFAULTS;
    if (!defaults) return;

    let content = JSON.parse(JSON.stringify(defaults));
    let newsTimer = null;
    let activeNewsIndex = 0;
    let newsPaused = false;
    let heroSlidesTimer = null;

    function element(tag, className, value) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (value !== undefined) node.textContent = value;
        return node;
    }

    function safeLink(value) {
        if (typeof value !== 'string') return '';
        const url = value.trim();
        if (!url || url.startsWith('//') || url.includes('\\') || /[\u0000-\u001f]/.test(url)) return '';
        try {
            const parsed = new URL(url, window.location.href);
            return ['http:', 'https:'].includes(parsed.protocol) ? url : '';
        } catch (error) {
            return '';
        }
    }

    function makeLink(url, label, className, external) {
        const anchor = element('a', className, label);
        anchor.href = safeLink(url) || '#application-portal';
        if (external && anchor.href !== '#application-portal') {
            anchor.target = '_blank';
            anchor.rel = 'noopener noreferrer';
        }
        return anchor;
    }

    function sectionHeading(title, description) {
        const heading = element('div', 'section-title');
        heading.append(element('h2', '', title));
        if (description) heading.append(element('p', '', description));
        return heading;
    }

    function paragraphList(parent, paragraphs) {
        paragraphs.forEach(text => parent.append(element('p', '', text)));
    }

    function applyHero() {
        const hero = document.getElementById('home');
        if (!hero) return;
        hero.classList.add('professional-hero', 'professional-home');
        const imageUrls = Array.isArray(content.hero.images)
            ? content.hero.images.map(image => safeLink(image && image.imageUrl)).filter(Boolean)
            : [safeLink(content.hero.imageUrl)].filter(Boolean);
        const imageUrl = imageUrls[0] || safeLink(content.hero.imageUrl);
        if (imageUrl) {
            hero.style.setProperty('--professional-hero-image', `url("${new URL(imageUrl, document.baseURI).href}")`);
        } else {
            hero.style.removeProperty('--professional-hero-image');
        }
        const slideContainer = hero.querySelector('.hero-background-slides');
        if (slideContainer) {
            if (heroSlidesTimer !== null) {
                window.clearInterval(heroSlidesTimer);
                heroSlidesTimer = null;
            }
            const slides = imageUrls.map((url, index) => {
                const slide = element('div', `hero-background-slide${index === 0 ? ' is-active' : ''}`);
                slide.style.backgroundImage = `url("${new URL(url, document.baseURI).href}")`;
                return slide;
            });
            slideContainer.replaceChildren(...slides);
            const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (slides.length > 1 && !reduceMotion) {
                let activeIndex = 0;
                heroSlidesTimer = window.setInterval(() => {
                    if (document.hidden) return;
                    const nextIndex = (activeIndex + 1) % slides.length;
                    slides[activeIndex].classList.remove('is-active');
                    slides[nextIndex].classList.add('is-active');
                    activeIndex = nextIndex;
                }, 6000);
            }
        }
        const contentNode = hero.querySelector('.hero-content');
        if (!contentNode) return;
        const eyebrow = contentNode.querySelector('.hero-eyebrow');
        if (eyebrow) eyebrow.lastChild.textContent = ` ${content.hero.eyebrow}`;
        const title = contentNode.querySelector('h1');
        if (title) title.textContent = content.hero.title;
        const description = contentNode.querySelector(':scope > p:not(.hero-eyebrow)');
        if (description) description.textContent = content.hero.description;
        const actions = contentNode.querySelector('.hero-buttons');
        if (!actions) return;
        actions.replaceChildren();
        actions.append(makeLink(content.booking.freeUrl, content.hero.freeAppointmentLabel, 'btn btn-primary', true));
        actions.append(makeLink('portal/register.html', content.hero.applicationLabel, 'btn btn-outline'));
        actions.append(makeLink(content.booking.paidUrl, content.hero.paidAppointmentLabel, 'hero-paid-link', true));
    }

    function applyStats() {
        const section = document.querySelector('.stats');
        if (!section) return;
        section.classList.add('professional-stats', 'professional-home');
        const container = section.querySelector('.stats-container');
        if (!container) return;
        container.replaceChildren();
        const statIds = ['clients', 'success', 'countries', 'experience'];
        content.stats.forEach((stat, index) => {
            const item = element('div', 'stat-item');
            const number = element('div', 'stat-number', stat.value);
            if (statIds[index]) number.id = statIds[index];
            item.append(number, element('div', 'stat-label', stat.label));
            container.append(item);
        });
    }

    function applyAbout() {
        const section = document.getElementById('about');
        if (!section) return;
        section.classList.add('professional-home');
        const container = section.querySelector('.container');
        container.replaceChildren();
        const layout = element('div', 'professional-about');
        const copy = element('div', 'professional-copy');
        copy.append(element('h2', '', content.about.title));
        paragraphList(copy, content.about.paragraphs);
        copy.append(makeLink('portal/register.html', 'Talk with our team', 'btn btn-primary professional-inline-cta'));
        const imageSrc = safeLink(content.about.imageUrl);
        const buildImage = () => {
            const image = element('img');
            image.src = new URL(imageSrc, document.baseURI).href;
            image.alt = content.about.imageAlt || 'Global Immigration SC';
            image.loading = 'lazy';
            return image;
        };
        const videoUrl = safeLink(content.about.videoUrl);
        if (videoUrl) {
            const video = element('video', 'professional-about-media');
            video.src = new URL(videoUrl, document.baseURI).href;
            if (imageSrc) video.poster = new URL(imageSrc, document.baseURI).href;
            video.autoplay = true;
            video.muted = true;
            video.loop = true;
            video.playsInline = true;
            video.setAttribute('playsinline', '');
            video.setAttribute('muted', '');
            video.preload = 'metadata';
            video.setAttribute('aria-label', content.about.imageAlt || 'Global Immigration SC');
            video.addEventListener('error', () => {
                if (imageSrc) video.replaceWith(buildImage());
                else video.remove();
            });
            layout.append(copy, video);
        } else if (imageSrc) {
            layout.append(copy, buildImage());
        } else {
            layout.classList.add('professional-about-text-only');
            layout.append(copy);
        }
        container.append(layout);
    }

    function applyServices() {
        const section = document.getElementById('services');
        if (!section) return;
        section.classList.add('professional-home');
        const container = section.querySelector('.container');
        container.replaceChildren(sectionHeading('Services', 'Practical support for your study, work, travel, and relocation plans.'));
        const grid = element('div', 'professional-grid');
        content.services.forEach(service => {
            const card = element('article', 'professional-card');
            card.append(element('i', `fas ${service.icon} professional-icon`), element('h3', '', service.title), element('p', '', service.description));
            card.append(makeLink('portal/register.html', 'Start an application', 'professional-card-link'));
            grid.append(card);
        });
        container.append(grid);
    }

    function applyPortal() {
        const section = document.getElementById('application-portal');
        if (!section) return;
        section.classList.add('professional-home');
        const container = section.querySelector('.container');
        container.replaceChildren();
        const banner = element('div', 'professional-portal');
        const copy = element('div');
        copy.append(element('h2', '', 'Your application, in one place'), element('p', '', 'Create an applicant account to begin, or sign in to continue an existing application.'));
        const actions = element('div', 'professional-portal-actions');
        actions.append(makeLink('portal/register.html', 'Create an account', 'btn btn-primary'), makeLink('portal/login.html', 'Applicant login', 'btn btn-outline'));
        banner.append(copy, actions);
        container.append(banner);
    }

    function applyDestinations() {
        const section = document.getElementById('destinations');
        if (!section) return;
        const oldTracker = document.querySelector('.status-tracker');
        if (oldTracker) {
            const oldTrackerSection = oldTracker.closest('section');
            if (oldTrackerSection) oldTrackerSection.remove();
        }
        section.classList.add('professional-home');
        const container = section.querySelector('.container');
        container.replaceChildren(sectionHeading(content.destinations.title, content.destinations.description));
        const filters = element('div', 'professional-filters');
        const search = element('input');
        search.type = 'search';
        search.placeholder = 'Search countries';
        search.setAttribute('aria-label', 'Search countries');
        const region = element('select');
        region.setAttribute('aria-label', 'Filter by region');
        [['all', 'All regions'], ['north-america', 'North America'], ['south-america', 'South America'], ['europe', 'Europe'], ['asia-pacific', 'Asia Pacific'], ['middle-east', 'Middle East'], ['africa', 'Africa']].forEach(([value, label]) => {
            const option = element('option', '', label);
            option.value = value;
            region.append(option);
        });
        const visa = element('select');
        visa.setAttribute('aria-label', 'Filter by visa type');
        [['all', 'All visa categories'], ['student', 'Student'], ['work', 'Work'], ['tourist', 'Visitor'], ['business', 'Business'], ['residence', 'Residence']].forEach(([value, label]) => {
            const option = element('option', '', label);
            option.value = value;
            visa.append(option);
        });
        filters.append(search, region, visa);
        const count = element('p', 'professional-country-count');
        const grid = element('div', 'professional-country-grid');
        const countries = content.destinations.countries || [];
        function renderCountries() {
            const term = search.value.trim().toLowerCase();
            const filtered = countries.filter(country =>
                country.name.toLowerCase().includes(term) &&
                (region.value === 'all' || country.continent === region.value) &&
                (visa.value === 'all' || country.visaTypes.includes(visa.value))
            );
            count.textContent = `${filtered.length} destinations shown`;
            grid.replaceChildren();
            filtered.forEach(country => {
                const card = element('article', 'professional-country');
                const flag = element('span', 'professional-country-flag');
                const flagCode = Array.from(country.flag || '', character =>
                    String.fromCharCode(character.codePointAt(0) - 0x1f1e6 + 65).toLowerCase()
                ).join('');
                if (/^[a-z]{2}$/.test(flagCode)) {
                    const image = element('img');
                    image.src = `assets/flags/${flagCode}.svg`;
                    image.alt = '';
                    image.setAttribute('aria-hidden', 'true');
                    image.loading = 'lazy';
                    image.width = 30;
                    image.height = 22;
                    image.addEventListener('error', () => {
                        image.replaceWith(element('span', 'professional-country-flag-fallback', country.flag || country.name.slice(0, 2).toUpperCase()));
                    }, { once: true });
                    flag.append(image);
                } else {
                    flag.append(element('span', 'professional-country-flag-fallback', country.flag || country.name.slice(0, 2).toUpperCase()));
                }
                const details = element('div');
                details.append(element('div', 'professional-country-name', country.name));
                details.append(element('div', 'professional-country-types', country.visaTypes.map(type => ({
                    student: 'Student', work: 'Work', tourist: 'Visitor', business: 'Business', residence: 'Residence'
                }[type] || type)).join(' · ')));
                card.append(flag, details);
                grid.append(card);
            });
        }
        search.addEventListener('input', renderCountries);
        region.addEventListener('change', renderCountries);
        visa.addEventListener('change', renderCountries);
        renderCountries();
        const disclaimer = element('p', 'professional-disclaimer', content.destinations.disclaimer);
        container.append(filters, count, grid, disclaimer);
        const tracker = element('div', 'professional-track');
        tracker.append(element('h3', '', 'Track your application status'), element('p', '', 'Enter the application ID provided by your applicant account or agent, plus the registered email address.'));
        const form = element('form');
        const appId = element('input');
        appId.name = 'applicationId';
        appId.required = true;
        appId.placeholder = 'Application ID';
        appId.setAttribute('aria-label', 'Application ID');
        appId.autocomplete = 'off';
        const email = element('input');
        email.name = 'email';
        email.type = 'email';
        email.required = true;
        email.placeholder = 'Registered email address';
        email.setAttribute('aria-label', 'Registered email address');
        email.autocomplete = 'email';
        const button = element('button', 'btn btn-primary', 'Track status');
        button.type = 'submit';
        const result = element('div', 'professional-track-result');
        result.setAttribute('role', 'status');
        result.setAttribute('aria-live', 'polite');
        form.append(appId, email, button);
        form.addEventListener('submit', event => {
            event.preventDefault();
            checkApplicationStatus(appId.value.trim(), email.value.trim(), result, button);
        });
        tracker.append(form, result);
        const portalLink = element('p', '', 'Don’t have an application ID? ');
        portalLink.append(makeLink('portal/register.html', 'Start an application'));
        tracker.append(portalLink);
        container.append(tracker);
    }

    function applyJourneyFinder() {
        const form = document.getElementById('journeyFinderForm');
        const countrySelect = document.getElementById('journeyFinderCountry');
        const feedback = document.getElementById('journeyFinderFeedback');
        if (!form || !countrySelect || !feedback) return;

        countrySelect.replaceChildren(element('option', '', 'Any destination'));
        countrySelect.firstElementChild.value = '';
        (content.destinations.countries || []).forEach(country => {
            const option = element('option', '', country.name);
            option.value = country.name;
            countrySelect.append(option);
        });

        if (form.dataset.initialized === 'true') return;
        form.dataset.initialized = 'true';
        form.addEventListener('submit', event => {
            event.preventDefault();
            const destinations = document.getElementById('destinations');
            const search = destinations && destinations.querySelector('.professional-filters input[type="search"]');
            const region = destinations && destinations.querySelector('.professional-filters select[aria-label="Filter by region"]');
            const visa = destinations && destinations.querySelector('.professional-filters select[aria-label="Filter by visa type"]');
            if (!search || !region || !visa) {
                feedback.textContent = 'The destination directory is unavailable right now. Please try again later.';
                return;
            }

            const pathway = document.getElementById('journeyFinderPathway').value;
            search.value = countrySelect.value;
            region.value = 'all';
            visa.value = pathway;
            search.dispatchEvent(new Event('input', { bubbles: true }));
            region.dispatchEvent(new Event('change', { bubbles: true }));
            visa.dispatchEvent(new Event('change', { bubbles: true }));

            const pathwayLabel = document.getElementById('journeyFinderPathway').selectedOptions[0].textContent;
            const countryLabel = countrySelect.value || 'all destinations';
            feedback.textContent = `Showing ${pathwayLabel.toLowerCase()} guidance for ${countryLabel}.`;
            destinations.scrollIntoView({
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
            });
            search.focus({ preventScroll: true });
        });
    }

    function checkApplicationStatus(applicationId, email, result, button) {
        result.className = 'professional-track-result is-error';
        result.textContent = 'Checking your application...';
        result.style.display = 'block';
        button.disabled = true;
        const url = `${API_URL}/application-status?applicationId=${encodeURIComponent(applicationId)}&email=${encodeURIComponent(email)}`;
        fetch(url)
            .then(async response => {
                const data = await response.json();
                if (!response.ok) {
                    if (response.status === 404) return data;
                    throw new Error(data.message || 'Unable to check status');
                }
                return data;
            })
            .then(data => {
                result.replaceChildren();
                if (!data.available) {
                    result.className = 'professional-track-result is-error';
                    result.textContent = 'No application is currently available for those details. Please check the ID and email or sign in to your applicant account.';
                    return;
                }
                result.className = 'professional-track-result is-found';
                result.append(element('strong', '', `Status: ${data.application.status || 'In progress'}`));
                if (data.application.updatedAt) {
                    result.append(element('p', '', `Last updated: ${new Date(data.application.updatedAt).toLocaleDateString()}`));
                }
                if (Array.isArray(data.application.history) && data.application.history.length) {
                    const list = element('ul', 'professional-history');
                    data.application.history.forEach(item => {
                        const line = element('li', '', item.label);
                        if (item.date) line.append(document.createTextNode(` — ${new Date(item.date).toLocaleDateString()}`));
                        if (item.detail) line.append(document.createTextNode(`: ${item.detail}`));
                        list.append(line);
                    });
                    result.append(list);
                }
            })
            .catch(error => {
                result.className = 'professional-track-result is-error';
                result.textContent = error.message || 'Could not check the application status right now. Please try again later.';
            })
            .finally(() => { button.disabled = false; });
    }

    function applyPartners() {
        const section = document.getElementById('partners');
        if (!section) return;
        section.classList.add('professional-partners', 'professional-home');
        const container = section.querySelector('.container');
        container.replaceChildren(sectionHeading(content.partners.title, content.partners.description));
        const grid = element('div', 'professional-grid');
        content.partners.items.forEach(partner => {
            const card = element('article', 'professional-card professional-partner-card');
            if (safeLink(partner.imageUrl)) {
                const image = element('img', 'professional-partner-image');
                image.src = safeLink(partner.imageUrl);
                image.alt = `${partner.name} logo`;
                image.loading = 'lazy';
                image.addEventListener('error', () => image.remove(), { once: true });
                card.append(image);
            }
            if (/750\+/i.test(partner.description)) {
                card.append(element('strong', 'professional-partner-highlight', '750+ universities'));
            }
            card.append(element('small', '', partner.category), element('h3', '', partner.name), element('p', '', partner.description), element('span', '', new URL(safeLink(partner.url) || window.location.href).hostname.replace(/^www\./, '')));
            const link = makeLink(partner.url, 'Visit institution website', '');
            link.classList.add('professional-card-link');
            link.setAttribute('aria-label', `Visit ${partner.name}`);
            card.append(link);
            grid.append(card);
        });
        container.append(grid);
        if (content.partners.partnerships.length) {
            const sub = element('div', 'professional-partnerships');
            sub.append(sectionHeading('Featured study destinations', 'Review current programme availability directly with each institution.'));
            const cards = element('div', 'professional-grid professional-partnerships-grid');
            content.partners.partnerships.forEach(partner => {
                const card = element('article', 'professional-card');
                card.append(element('h3', '', partner.name), element('p', '', partner.location), element('p', '', partner.description), element('p', '', partner.offer));
                card.append(makeLink(partner.url, 'Visit institution website', 'professional-card-link', true));
                cards.append(card);
            });
            sub.append(cards);
            container.append(sub);
        }
        if (content.partners.universities.length) {
            const sub = element('div', 'professional-universities');
            sub.append(sectionHeading('Universities our clients explore', 'Institution names are listed for reference. Confirm admission requirements and programmes directly with each university.'));
            const list = element('div', 'professional-university-list');
            content.partners.universities.forEach(university => {
                const card = element('article', 'professional-university-card');
                if (safeLink(university.imageUrl)) {
                    const logo = element('img', 'professional-university-logo');
                    logo.src = safeLink(university.imageUrl);
                    logo.alt = `${university.name} logo`;
                    logo.loading = 'lazy';
                    logo.addEventListener('error', () => logo.remove(), { once: true });
                    card.append(logo);
                }
                const details = element('div', 'professional-university-details');
                details.append(element('strong', '', university.name), element('span', '', university.country));
                card.append(details);
                list.append(card);
            });
            sub.append(list);
            container.append(sub);
        }
    }

    function applyProcessAndStories() {
        const process = document.querySelector('.section.process');
        if (process) {
            process.classList.add('professional-home');
            const container = process.querySelector('.container');
            container.replaceChildren(sectionHeading(content.process.title, content.process.description));
            const grid = element('div', 'professional-grid');
            content.process.steps.forEach((step, index) => {
                const card = element('article', 'professional-card');
                card.append(element('div', 'professional-icon', `0${index + 1}`), element('h3', '', step.title), element('p', '', step.description));
                grid.append(card);
            });
            container.append(grid);
        }
        const stories = document.querySelector('.section.testimonials');
        if (stories) {
            stories.classList.add('professional-testimonials', 'professional-home');
            const container = stories.querySelector('.container');
            container.replaceChildren(sectionHeading('Client experiences', 'People we have supported share their experiences in their own words.'));
            const grid = element('div', 'professional-grid');
            content.stories.forEach(story => {
                const card = element('article', 'professional-card');
                if (safeLink(story.imageUrl)) {
                    const image = element('img', 'professional-story-image');
                    image.src = safeLink(story.imageUrl);
                    image.alt = `${story.name} — client story`;
                    image.loading = 'lazy';
                    card.append(image);
                }
                card.append(element('blockquote', 'professional-testimonial-quote', `“${story.quote}”`));
                const person = element('div', 'professional-person');
                person.append(element('strong', '', story.name), element('span', '', story.detail));
                card.append(person);
                grid.append(card);
            });
            container.append(grid);
        }
    }

    function applyFounderAndTeam() {
        const founder = document.querySelector('.section.founder');
        if (founder) {
            founder.classList.add('professional-home');
            const container = founder.querySelector('.container');
            container.replaceChildren();
            const layout = element('div', 'professional-founder');
            const image = element('img');
            image.src = safeLink(content.founder.imageUrl) || 'Founder.jpg';
            image.alt = `${content.founder.name}, ${content.founder.role}`;
            image.loading = 'lazy';
            const copy = element('div', 'professional-copy');
            copy.append(element('p', 'hero-eyebrow', 'A message from our leadership'), element('h2', '', content.founder.name));
            paragraphList(copy, content.founder.paragraphs);
            copy.append(element('strong', '', content.founder.role));
            layout.append(image, copy);
            container.append(layout);
        }
        const team = document.querySelector('.section.team');
        if (team) {
            team.classList.add('professional-home');
            const container = team.querySelector('.container');
            container.replaceChildren(sectionHeading('Our team', 'Meet the professionals who support our applicants and partners.'));
            const grid = element('div', 'professional-grid');
            content.team.forEach(person => {
                const card = element('article', 'professional-card professional-team-card');
                if (safeLink(person.imageUrl)) {
                    const image = element('img', 'professional-team-image');
                    image.src = safeLink(person.imageUrl);
                    image.alt = person.name;
                    image.loading = 'lazy';
                    card.append(image);
                }
                card.append(element('h3', '', person.name), element('p', 'professional-team-role', person.role), element('p', '', person.description));
                grid.append(card);
            });
            container.append(grid);
        }
    }

    function applyNews() {
        const slider = document.getElementById('newsSlider');
        const target = document.getElementById('newsContent');
        if (!slider || !target) return;
        slider.classList.add('professional-news');
        target.replaceChildren();
        const controls = element('div', 'news-slide-controls');
        const previous = element('button');
        previous.type = 'button';
        previous.setAttribute('aria-label', 'Previous news item');
        previous.innerHTML = '<i class="fas fa-chevron-left" aria-hidden="true"></i>';
        const pause = element('button');
        pause.type = 'button';
        pause.setAttribute('aria-label', 'Pause news rotation');
        pause.innerHTML = '<i class="fas fa-pause" aria-hidden="true"></i>';
        const next = element('button');
        next.type = 'button';
        next.setAttribute('aria-label', 'Next news item');
        next.innerHTML = '<i class="fas fa-chevron-right" aria-hidden="true"></i>';
        controls.append(previous, pause, next);
        const render = () => {
            target.replaceChildren();
            if (!content.news.length) {
                target.textContent = 'No news updates are available right now.';
                return;
            }
            activeNewsIndex = (activeNewsIndex + content.news.length) % content.news.length;
            const item = content.news[activeNewsIndex];
            const slide = element('article', 'news-slide');
            slide.setAttribute('aria-live', 'polite');
            slide.append(element('span', 'news-slide-date', item.date));
            const copy = element('div');
            copy.append(element('span', 'news-slide-category', item.category));
            const title = element('p', 'news-slide-title');
            const href = safeLink(item.url);
            if (href) title.append(makeLink(href, item.title, '', true));
            else title.textContent = item.title;
            copy.append(title);
            slide.append(copy, controls);
            target.append(slide);
        };
        previous.addEventListener('click', () => { activeNewsIndex--; render(); });
        next.addEventListener('click', () => { activeNewsIndex++; render(); });
        pause.addEventListener('click', () => {
            newsPaused = !newsPaused;
            pause.setAttribute('aria-label', newsPaused ? 'Resume news rotation' : 'Pause news rotation');
            pause.innerHTML = `<i class="fas fa-${newsPaused ? 'play' : 'pause'}" aria-hidden="true"></i>`;
        });
        slider.addEventListener('mouseenter', () => { newsPaused = true; });
        slider.addEventListener('mouseleave', () => { newsPaused = false; });
        slider.addEventListener('focusin', () => { newsPaused = true; });
        slider.addEventListener('focusout', () => { newsPaused = false; });
        render();
        if (newsTimer) clearInterval(newsTimer);
        newsTimer = setInterval(() => {
            if (!newsPaused && content.news.length > 1) { activeNewsIndex++; render(); }
        }, 6500);
    }

    function applyNewsletterAndFraud() {
        const newsletter = document.getElementById('newsletter');
        if (newsletter) {
            newsletter.classList.add('professional-newsletter', 'professional-home');
            const container = newsletter.querySelector('.container');
            container.replaceChildren();
            const box = element('div', 'professional-newsletter-box');
            const copy = element('div');
            copy.append(element('h2', '', content.newsletter.title), element('p', '', content.newsletter.description), element('p', '', content.newsletter.privacy));
            const form = element('form', 'professional-newsletter-form');
            form.id = 'newsletterForm';
            const email = element('input');
            email.type = 'email';
            email.id = 'newsletterEmail';
            email.name = 'email';
            email.autocomplete = 'email';
            email.placeholder = 'Email address';
            email.required = true;
            email.setAttribute('aria-label', 'Email address');
            const button = element('button', 'btn btn-primary', 'Subscribe');
            button.type = 'submit';
            form.append(email, button);
            const status = element('p');
            status.id = 'newsletterFeedback';
            status.setAttribute('role', 'status');
            box.append(copy, form);
            container.append(box, status);
            const social = document.querySelector('.social-share-section');
            if (social) social.remove();
            form.addEventListener('submit', subscribe);
        }
        const fraud = document.getElementById('report-fraud');
        if (fraud) {
            fraud.classList.add('professional-home');
            const container = fraud.querySelector('.container');
            if (container) {
                container.replaceChildren(sectionHeading(content.fraud.title, content.fraud.description));
                const note = element('p', 'professional-fraud-note', content.fraud.disclaimer);
                container.append(note);
                const button = element('button', 'btn btn-primary', 'Report suspected fraud');
                button.type = 'button';
                button.id = 'openReportFormBtn';
                container.append(button);
                button.addEventListener('click', () => {
                    const modal = document.getElementById('fraudModal');
                    if (modal) modal.style.display = 'flex';
                    document.body.style.overflow = 'hidden';
                    if (typeof window.resetReportForm === 'function') window.resetReportForm();
                    if (typeof window.goToStep === 'function') window.goToStep(1);
                });
            }
        }
    }

    function applyContact() {
        const section = document.getElementById('contact');
        if (!section || !content.contact) return;
        const info = content.contact;
        const container = section.querySelector('.container');
        if (!container) return;

        const title = sectionHeading(info.title, info.description);
        const existingTitle = container.querySelector('.section-title');
        if (existingTitle) existingTitle.replaceWith(title);
        else container.prepend(title);

        const column = container.querySelector('.contact-info');
        if (!column) return;
        column.replaceChildren();
        column.append(element('h3', '', info.officeTitle));

        const details = element('div', 'contact-details');
        const addItem = (iconClass, lines) => {
            if (!lines.length) return;
            const item = element('div', 'contact-item');
            const icon = element('div', 'contact-icon');
            icon.append(element('i', iconClass));
            const text = element('div', 'contact-text');
            lines.forEach((line, index) => {
                if (index) text.append(element('br'));
                text.append(typeof line === 'string' ? document.createTextNode(line) : line);
            });
            item.append(icon, text);
            details.append(item);
        };

        if (info.address) addItem('fas fa-map-marker-alt', [info.address]);
        const phones = (info.phones || []).filter(Boolean);
        if (phones.length) addItem('fas fa-phone-alt', phones);

        const emailLines = (info.emails || []).reduce((lines, entry) => {
            const address = String(entry && entry.email || '').trim();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return lines;
            const line = element('span');
            const link = element('a', '', address);
            link.href = `mailto:${address}`;
            line.append(link);
            const label = String(entry.label || '').trim();
            if (label) line.append(document.createTextNode(` ( ${label} )`));
            lines.push(line);
            return lines;
        }, []);
        addItem('fas fa-envelope', emailLines);
        column.append(details);

        const hours = (info.hours || []).filter(row => row && (row.day || row.time));
        if (hours.length) {
            const block = element('div', 'office-hours');
            block.append(element('h4', '', info.hoursTitle));
            const table = element('table', 'hours-table');
            hours.forEach(row => {
                const tr = element('tr');
                tr.append(element('td', '', row.day), element('td', '', row.time));
                table.append(tr);
            });
            block.append(table);
            column.append(block);
        }

        const actions = element('div', 'hero-buttons');
        actions.style.cssText = 'justify-content: flex-start; margin-top: 30px;';
        const officeUrl = safeLink(info.officeUrl);
        if (officeUrl) actions.append(makeLink(officeUrl, info.officeLabel || 'Visit Our Office', 'btn btn-primary', true));
        const whatsappUrl = safeLink(info.whatsappUrl);
        if (whatsappUrl) actions.append(makeLink(whatsappUrl, info.whatsappLabel || 'Chat on WhatsApp', 'btn btn-outline', true));
        if (actions.childElementCount) column.append(actions);
    }

    async function subscribe(event) {
        event.preventDefault();
        event.stopImmediatePropagation();
        const form = event.target;
        const email = form.querySelector('input[type="email"]').value.trim();
        const button = form.querySelector('button');
        const feedback = document.getElementById('newsletterFeedback');
        const original = button.textContent;
        button.disabled = true;
        button.textContent = 'Submitting…';
        if (feedback) feedback.textContent = '';
        try {
            const response = await fetch(`${API_URL}/newsletter`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Unable to subscribe right now.');
            form.reset();
            if (feedback) feedback.textContent = data.message;
        } catch (error) {
            if (feedback) feedback.textContent = error.message || 'Unable to subscribe right now. Please try again.';
        } finally {
            button.disabled = false;
            button.textContent = original;
        }
    }

    async function subscribeExitPopup(event) {
        event.preventDefault();
        event.stopImmediatePropagation();
        const form = event.target;
        const input = form.querySelector('input[type="email"]');
        const button = form.querySelector('button[type="submit"]');
        const original = button.textContent;
        button.disabled = true;
        button.textContent = 'Submitting…';
        try {
            const response = await fetch(`${API_URL}/newsletter`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: input.value.trim() })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Unable to subscribe right now.');
            alert(data.message);
            form.reset();
            const popup = document.getElementById('exitPopup');
            if (popup) popup.style.display = 'none';
            localStorage.setItem('exitPopupClosed', 'true');
        } catch (error) {
            alert(error.message || 'Unable to subscribe right now. Please try again.');
        } finally {
            button.disabled = false;
            button.textContent = original;
        }
    }

    async function submitFraudReport(button) {
        const field = id => document.getElementById(id);
        const verification = field('humanVerification');
        const consent = field('legalConsent');
        const email = field('reporterEmail');
        const anonymous = field('anonymousReport');
        if (!consent || !consent.checked || !verification || verification.value.trim().toUpperCase() !== 'I AM HUMAN') {
            alert('Confirm the declaration and complete the security check before submitting.');
            return;
        }
        if ((!anonymous || !anonymous.checked) && email && !email.checkValidity()) {
            alert('Enter a valid contact email address or choose an anonymous report.');
            return;
        }
        const original = button.innerHTML;
        button.disabled = true;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting…';
        const data = {
            anonymousReport: Boolean(anonymous && anonymous.checked),
            reporterName: field('reporterName') ? field('reporterName').value : '',
            reporterEmail: email ? email.value : '',
            reporterPhone: field('reporterPhone') ? field('reporterPhone').value : '',
            contactMethod: document.querySelector('input[name="contactMethod"]:checked')?.value || '',
            incidentCountry: field('incidentCountry') ? field('incidentCountry').value : '',
            incidentCity: field('incidentCity') ? field('incidentCity').value : '',
            suspectName: field('suspectName') ? field('suspectName').value : '',
            suspectWebsite: field('suspectWebsite') ? field('suspectWebsite').value : '',
            suspectContact: field('suspectContact') ? field('suspectContact').value : '',
            incidentDateFrom: field('incidentDateFrom') ? field('incidentDateFrom').value : '',
            incidentDateTo: field('incidentDateTo') ? field('incidentDateTo').value : '',
            currency: field('currency') ? field('currency').value : 'USD',
            amountPaid: field('amountPaid') ? field('amountPaid').value : '0',
            paymentMethods: Array.from(document.querySelectorAll('input[name="paymentMethod"]:checked')).map(item => item.value).join(', '),
            complaintSummary: field('complaintSummary') ? field('complaintSummary').value : '',
            detailedDescription: field('detailedDescription') ? field('detailedDescription').value : '',
            witnesses: field('witnesses') ? field('witnesses').value : '',
            evidenceDetails: field('evidenceDetails') ? field('evidenceDetails').value : '',
            legalConsent: consent.checked,
            humanVerification: verification.value
        };
        try {
            const response = await fetch(`${API_URL}/fraud-reports`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Could not submit the report.');
            document.querySelectorAll('#fraudModal .form-step').forEach(step => { step.style.display = 'none'; });
            const success = document.getElementById('reportSuccess');
            const reportId = document.getElementById('successReportId');
            if (success) success.style.display = 'block';
            if (reportId) reportId.textContent = result.reportId;
        } catch (error) {
            alert(error.message || 'Could not submit the report. Please try again.');
        } finally {
            button.innerHTML = original;
            button.disabled = false;
        }
    }

    function installFormCapture() {
        document.addEventListener('submit', event => {
            if (event.target && event.target.id === 'newsletterForm') subscribe(event);
            if (event.target && event.target.id === 'exitNewsletter') subscribeExitPopup(event);
        }, true);
        document.addEventListener('click', event => {
            const target = event.target instanceof Element ? event.target.closest('#trackStatus') : null;
            if (target) {
                event.preventDefault();
                event.stopImmediatePropagation();
                const appId = document.getElementById('applicationId');
                const email = document.getElementById('trackerEmail');
                const result = document.getElementById('trackerResult');
                if (!appId || !email || !result) return;
                result.style.display = 'block';
                result.textContent = '';
                result.className = 'professional-track-result';
                if (!appId.value.trim() || !email.value.trim()) {
                    result.className += ' is-error';
                    result.textContent = 'Enter both the application ID and registered email address.';
                    return;
                }
                checkApplicationStatus(appId.value.trim(), email.value.trim(), result, target);
                return;
            }
            const submit = event.target instanceof Element ? event.target.closest('#submitReportBtn') : null;
            if (submit) {
                event.preventDefault();
                event.stopImmediatePropagation();
                submitFraudReport(submit);
            }
        }, true);
    }

    function reorderSections() {
        const main = document.querySelector('#main-content');
        if (!main) return;
        const desired = ['#journey-finder', '.stats', '#about', '#destinations', '#services', '#application-portal', '.section.process', '#partners', '.section.testimonials', '#blog', '.section.founder', '.section.team', '#newsletter', '#report-fraud', '#contact'];
        const sections = desired.map(selector => {
            const node = document.querySelector(selector);
            return node && (node.tagName === 'SECTION' || node.parentElement.tagName === 'SECTION' ? (node.tagName === 'SECTION' ? node : node.parentElement) : node);
        }).filter((node, index, list) => node && node.parentElement === main && list.indexOf(node) === index);
        sections.forEach(node => main.append(node));
    }

    function render() {
        applyHero();
        applyStats();
        applyNews();
        applyAbout();
        applyServices();
        applyPortal();
        applyDestinations();
        applyJourneyFinder();
        applyPartners();
        applyProcessAndStories();
        applyFounderAndTeam();
        applyNewsletterAndFraud();
        applyContact();
        reorderSections();
    }

    function loadContent() {
        const countries = fetch('data/destinations.json')
            .then(response => response.ok ? response.json() : [])
            .catch(() => []);
        Promise.all([fetch(`${API_URL}/site-content`).then(async response => {
            if (!response.ok) throw new Error('Public content unavailable');
            return response.json();
        }), countries]).then(([result, localCountries]) => {
            if (result && result.success && result.content) content = result.content;
            if ((!content.destinations.countries || !content.destinations.countries.length) && localCountries.length) {
                content.destinations.countries = localCountries;
            }
            render();
        }).catch(() => {
            countries.then(localCountries => {
                if (!content.destinations.countries.length) content.destinations.countries = localCountries;
                render();
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        installFormCapture();
        loadContent();
    });
})();
