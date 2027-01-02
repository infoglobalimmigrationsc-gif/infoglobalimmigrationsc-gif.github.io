(function () {
    'use strict';
    let homepageContentState = null;
    let paymentSettingsState = null;
    const HERO_IMAGE_LIMIT = 3;
    const contentLabels = {
        booking: 'Appointment links',
        hero: 'Hero section',
        images: 'Hero background images',
        stats: 'Homepage statistics',
        about: 'About section',
        news: 'Latest news',
        services: 'Services',
        destinations: 'Destinations',
        partners: 'Partners & universities',
        process: 'Application process',
        stories: 'Client stories',
        founder: 'Founder message',
        team: 'Team members',
        newsletter: 'Newsletter',
        fraud: 'Fraud reporting',
        contact: 'Contact section',
        phones: 'Phone numbers',
        emails: 'Email addresses',
        hours: 'Office hours',
        videoUrl: 'Video (shown instead of the image when set)'
    };
    const listItemTemplates = {
        stats: { value: '', label: '' },
        news: { date: '', category: '', title: '', url: '' },
        services: { title: '', description: '', icon: '' },
        countries: { name: '', flag: '', continent: '', visaTypes: [], note: '' },
        items: { name: '', category: '', description: '', url: '', imageUrl: '' },
        partnerships: { name: '', location: '', description: '', offer: '', url: '' },
        universities: { name: '', country: '', imageUrl: '' },
        steps: { title: '', description: '' },
        stories: { quote: '', name: '', detail: '', imageUrl: '' },
        team: { name: '', role: '', description: '', imageUrl: '' },
        images: { imageUrl: '' },
        emails: { email: '', label: '' },
        hours: { day: '', time: '' }
    };

    function api(path, options) {
        return apiFetch(path, options || {});
    }

    function make(tag, className, value) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (value !== undefined) node.textContent = value;
        return node;
    }

    function button(label, className, action) {
        const node = make('button', `btn btn-sm ${className || 'btn-primary'}`, label);
        node.type = 'button';
        node.addEventListener('click', action);
        return node;
    }

    function addSectionNavigation() {
        const nav = document.querySelector('.sidebar-nav');
        const main = document.querySelector('.admin-main');
        if (!nav || !main) return null;

        const entries = [
            ['homepage-content', 'fa-pen-to-square', 'Homepage content'],
            ['payment-settings', 'fa-money-bill-wave', 'Payment settings'],
            ['newsletter-subscribers', 'fa-envelope-open-text', 'Newsletter subscribers'],
            ['fraud-reports', 'fa-shield-alt', 'Fraud reports']
        ];
        entries.forEach(([id, icon, label]) => {
            const link = make('a');
            link.href = '#';
            link.dataset.section = id;
            link.append(make('i', `fas ${icon}`), document.createTextNode(` ${label}`));
            link.addEventListener('click', event => {
                event.preventDefault();
                document.querySelectorAll('.sidebar-nav a').forEach(item => item.classList.remove('active'));
                link.classList.add('active');
                document.querySelectorAll('.admin-section').forEach(item => item.classList.remove('active'));
                const section = document.getElementById(`${id}-section`);
                if (section) section.classList.add('active');
                if (id === 'homepage-content') loadHomepageContent();
                if (id === 'payment-settings') loadPaymentSettings();
                if (id === 'newsletter-subscribers') loadSubscribers();
                if (id === 'fraud-reports') loadFraudReports();
                const sidebar = document.getElementById('sidebar');
                if (sidebar) sidebar.classList.remove('open');
            });
            nav.append(link);

            const section = make('section', 'admin-section');
            section.id = `${id}-section`;
            main.append(section);
        });

        return {
            content: document.getElementById('homepage-content-section'),
            payments: document.getElementById('payment-settings-section'),
            subscribers: document.getElementById('newsletter-subscribers-section'),
            reports: document.getElementById('fraud-reports-section')
        };
    }

    function buildPaymentSettingsSection(section) {
        section.innerHTML = '';
        const style = document.createElement('style');
        style.textContent = `
            .payment-editor-help{color:rgba(255,255,255,.72);line-height:1.6;margin:0 0 14px}
            .payment-editor-group{border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:16px;margin:14px 0;background:rgba(255,255,255,.035)}
            .payment-editor-group h2{font-size:1.08rem;color:#fff;margin:0 0 12px}
            .payment-editor-label{display:block;margin:12px 0;color:rgba(255,255,255,.88);font-size:.86rem;font-weight:600}
            .payment-editor-label input,.payment-editor-label textarea{display:block;width:100%;margin-top:6px;padding:10px 12px;border:1px solid rgba(255,255,255,.2);border-radius:7px;background:#fff;color:#20232a}
            .payment-editor-label textarea{min-height:72px;resize:vertical}
            .payment-editor-card{border:1px solid rgba(255,255,255,.12);border-radius:9px;padding:12px;margin:10px 0;background:rgba(0,0,0,.12)}
            .payment-editor-card>summary{cursor:pointer;color:#fff;font-weight:650}
            .payment-editor-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
            .payment-editor-inline{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
            .payment-editor-checkbox{display:flex;align-items:center;gap:8px;color:#fff;margin:10px 0}
        `;
        style.id = 'paymentSettingsEditorStyles';
        const header = make('div', 'section-header');
        header.append(make('h1', '', 'Payment settings'));
        header.append(button('Reload', 'btn-outline', loadPaymentSettings));
        const description = make('p', 'payment-editor-help', 'Manage payment instructions and service prices without editing code. Applicants will see these details in their payment area.');
        const content = make('div');
        content.id = 'paymentSettingsEditorContent';
        const feedback = make('p', 'payment-editor-help');
        feedback.id = 'paymentSettingsEditorFeedback';
        feedback.setAttribute('role', 'status');
        const actions = make('div', 'payment-editor-actions');
        actions.append(button('Save payment settings', 'btn-primary', savePaymentSettings));
        section.append(style, header, description, content, actions, feedback);
    }

    function paymentField(label, value, onInput, options) {
        const config = options || {};
        const wrapper = make('label', 'payment-editor-label');
        wrapper.append(document.createTextNode(label));
        const input = document.createElement(config.multiline ? 'textarea' : 'input');
        if (config.multiline) input.value = value || '';
        else {
            input.type = config.type || 'text';
            if (config.type === 'number') input.step = '0.01';
            if (config.type === 'number') input.min = '0';
            input.value = value === undefined || value === null ? '' : String(value);
        }
        input.addEventListener('input', () => onInput(config.type === 'number' ? Number(input.value) : input.value));
        wrapper.append(input);
        return wrapper;
    }

    function slugify(value) {
        return String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'new-service';
    }

    function renderPaymentSettings() {
        const content = document.getElementById('paymentSettingsEditorContent');
        if (!content || !paymentSettingsState) return;
        content.innerHTML = '';

        const methods = make('div', 'payment-editor-group');
        methods.append(make('h2', '', 'Payment instructions'));
        paymentSettingsState.instructions.methods.forEach((method, index) => {
            const card = make('div', 'payment-editor-card');
            card.append(paymentField('Payment method name', method.name, value => { method.name = value; }));
            card.append(paymentField('Payment details', method.details, value => { method.details = value; }, { multiline: true }));
            const remove = button('Remove method', 'btn-outline', () => {
                paymentSettingsState.instructions.methods.splice(index, 1);
                renderPaymentSettings();
            });
            remove.disabled = paymentSettingsState.instructions.methods.length <= 1;
            card.append(remove);
            methods.append(card);
        });
        methods.append(button('Add payment method', 'btn-outline', () => {
            const id = `payment-method-${Date.now()}`;
            paymentSettingsState.instructions.methods.push({ id, name: '', details: '' });
            renderPaymentSettings();
        }));
        methods.append(paymentField('Payment notice', paymentSettingsState.instructions.notice, value => {
            paymentSettingsState.instructions.notice = value;
        }, { multiline: true }));

        const services = make('div', 'payment-editor-group');
        services.append(make('h2', '', 'Service packages and fees'));
        paymentSettingsState.services.forEach((entry, serviceIndex) => {
            const card = document.createElement('details');
            card.className = 'payment-editor-card';
            const summary = make('summary', '', `${entry.name || 'New service'} — $${Number(entry.amount || 0).toFixed(2)}`);
            card.append(summary);
            const fields = make('div', 'payment-editor-inline');
            fields.append(paymentField('Service name', entry.name, value => { entry.name = value; summary.textContent = `${value || 'New service'} — $${Number(entry.amount || 0).toFixed(2)}`; }));
            fields.append(paymentField('Category', entry.category, value => { entry.category = value; }));
            fields.append(paymentField('Full service price (USD)', entry.amount, value => {
                entry.amount = value;
                if (entry.installments.length === 1) entry.installments[0].amount = value;
                summary.textContent = `${entry.name || 'New service'} — $${Number(value || 0).toFixed(2)}`;
            }, { type: 'number' }));
            card.append(fields);
            card.append(make('p', 'payment-editor-help', entry.installments.length === 1
                ? 'The full-payment stage updates with this price.'
                : 'For split payments, stage amounts must add up exactly to the full service price.'));
            card.append(paymentField('Description', entry.description, value => { entry.description = value; }, { multiline: true }));
            const activeLabel = make('label', 'payment-editor-checkbox');
            const active = document.createElement('input');
            active.type = 'checkbox';
            active.checked = entry.active;
            active.addEventListener('change', () => { entry.active = active.checked; });
            activeLabel.append(active, document.createTextNode(' Available to applicants'));
            card.append(activeLabel);

            const stageHeading = make('h3', '', 'Payment stages');
            stageHeading.style.cssText = 'color:#fff;font-size:.95rem;margin:16px 0 8px;';
            card.append(stageHeading);
            entry.installments.forEach((stage, stageIndex) => {
                const stageCard = make('div', 'payment-editor-card');
                stageCard.append(make('strong', '', `Stage ${stageIndex + 1}`));
                const stageFields = make('div', 'payment-editor-inline');
                stageFields.append(paymentField('Stage label', stage.label, value => { stage.label = value; }));
                stageFields.append(paymentField('Stage amount (USD)', stage.amount, value => { stage.amount = value; }, { type: 'number' }));
                stageCard.append(stageFields);
                stageCard.append(button('Remove stage', 'btn-outline', () => {
                    entry.installments.splice(stageIndex, 1);
                    renderPaymentSettings();
                }));
                stageCard.lastChild.disabled = entry.installments.length <= 1;
                card.append(stageCard);
            });
            card.append(button('Add payment stage', 'btn-outline', () => {
                entry.installments.push({
                    id: `stage-${Date.now()}`,
                    label: `Milestone ${entry.installments.length + 1}`,
                    amount: 0
                });
                renderPaymentSettings();
            }));
            const removeService = button('Remove service package', 'btn-outline', () => {
                paymentSettingsState.services.splice(serviceIndex, 1);
                renderPaymentSettings();
            });
            removeService.disabled = paymentSettingsState.services.length <= 1;
            card.append(removeService);
            services.append(card);
        });
        services.append(button('Add service package', 'btn-outline', () => {
            const name = 'New service package';
            let id = `${slugify(name)}-${Date.now()}`;
            while (paymentSettingsState.services.some(entry => entry.id === id)) id += '-new';
            paymentSettingsState.services.push({
                id,
                name,
                category: '',
                amount: 0,
                currency: 'USD',
                description: '',
                active: true,
                installments: [{ id: `stage-${Date.now()}`, label: 'Full payment', amount: 0 }]
            });
            renderPaymentSettings();
        }));
        content.append(methods, services);
    }

    async function loadPaymentSettings() {
        const feedback = document.getElementById('paymentSettingsEditorFeedback');
        if (feedback) feedback.textContent = 'Loading payment settings…';
        try {
            const result = await api('payment-settings');
            paymentSettingsState = result.settings;
            renderPaymentSettings();
            if (feedback) feedback.textContent = result.updatedAt ? `Last saved: ${new Date(result.updatedAt).toLocaleString()}` : 'Showing the initial service and payment defaults.';
        } catch (error) {
            console.error('Could not load payment settings:', error);
            if (feedback) feedback.textContent = `Could not load payment settings: ${error.message}`;
        }
    }

    async function savePaymentSettings() {
        const feedback = document.getElementById('paymentSettingsEditorFeedback');
        if (!paymentSettingsState) {
            if (feedback) feedback.textContent = 'Load payment settings before saving.';
            return;
        }
        if (feedback) feedback.textContent = 'Saving payment settings…';
        try {
            const result = await api('payment-settings', {
                method: 'PUT',
                body: JSON.stringify(paymentSettingsState)
            });
            paymentSettingsState = result.settings;
            renderPaymentSettings();
            if (feedback) feedback.textContent = result.updatedAt
                ? `Payment settings saved. Last saved: ${new Date(result.updatedAt).toLocaleString()}`
                : 'Payment settings saved successfully.';
            if (typeof showToast === 'function') showToast('Payment settings saved.', 'success');
        } catch (error) {
            console.error('Could not save payment settings:', error);
            if (feedback) feedback.textContent = `Could not save payment settings: ${error.message}`;
            if (typeof showToast === 'function') showToast(`Could not save payment settings: ${error.message}`, 'error');
        }
    }

    function buildContentSection(section) {
        section.innerHTML = '';
        const style = document.createElement('style');
        style.textContent = `
            .homepage-editor-select{max-width:420px;margin:12px 0 18px}
            .homepage-editor-label{display:block;margin-top:18px;color:rgba(255,255,255,.9);font-size:.9rem;font-weight:650}
            .homepage-editor-help{color:rgba(255,255,255,.72);line-height:1.6;margin:0 0 12px}
            .homepage-editor-group{border:1px solid rgba(255,255,255,.13);border-radius:10px;padding:14px 16px;margin:10px 0;background:rgba(255,255,255,.035)}
            .homepage-editor-group>summary{cursor:pointer;color:#fff;font-weight:650}
            .homepage-editor-fields{padding-top:12px}
            .homepage-editor-field{display:block;margin:10px 0 16px}
            .homepage-editor-field>span{display:block;margin-bottom:6px;color:rgba(255,255,255,.86);font-size:.84rem;font-weight:600}
            .homepage-editor-field input,.homepage-editor-field textarea{width:100%;padding:10px 12px;border:1px solid rgba(255,255,255,.2);border-radius:7px;background:rgba(255,255,255,.96);color:#20232a}
            .homepage-editor-field textarea{min-height:84px;resize:vertical;line-height:1.55}
            .homepage-editor-list{margin:8px 0 15px}
            .homepage-editor-row{border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:10px 12px;margin:8px 0;background:rgba(0,0,0,.1)}
            .homepage-editor-row>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;color:rgba(255,255,255,.9);font-size:.88rem;font-weight:600}
            .homepage-editor-row-hint{flex:0 0 auto;color:rgba(255,255,255,.62);font-size:.76rem;font-weight:500}
            .homepage-editor-row-body{padding-top:6px}
            .homepage-editor-hint{color:rgba(255,255,255,.7);font-size:.82rem;line-height:1.5;margin:4px 0 12px}
            .homepage-editor-error{color:#ffb3b3}
        `;
        style.id = 'homepageToolsStyles';
        const header = make('div', 'section-header');
        header.append(make('h1', '', 'Homepage content & booking links'));
        const reload = button('Reload', 'btn-outline', loadHomepageContent);
        header.append(reload);
        const description = make('p', 'homepage-editor-help', 'Choose a website section, update its fields, add or remove list items, and upload photos or videos. Press Save changes to publish—no code editing is needed.');
        const categoryLabel = make('label', 'homepage-editor-label', 'Section to edit');
        const category = document.createElement('select');
        category.id = 'homepageContentCategory';
        category.className = 'glass-input homepage-editor-select';
        category.setAttribute('aria-label', 'Homepage content area');
        categoryLabel.htmlFor = category.id;
        const fields = make('div');
        fields.id = 'homepageContentFields';
        const feedback = make('p');
        feedback.id = 'homepageContentFeedback';
        feedback.setAttribute('role', 'status');
        feedback.style.cssText = 'color:rgba(255,255,255,.8);min-height:24px;margin-top:12px;';
        const actions = make('div');
        actions.style.cssText = 'display:flex;gap:10px;justify-content:flex-end;margin-top:12px;';
        actions.append(button('Save changes', 'btn-primary', saveHomepageContent));
        section.append(style, header, description, categoryLabel, category, fields, actions, feedback);
        category.addEventListener('change', renderSelectedHomepageFields);
    }

    function displayLabel(value) {
        const label = String(value);
        return contentLabels[label] || label.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ')
            .replace(/\b\w/g, character => character.toUpperCase());
    }

    function getAtPath(path) {
        return path.reduce((value, key) => value[key], homepageContentState);
    }

    function setAtPath(path, value) {
        const parent = getAtPath(path.slice(0, -1));
        parent[path[path.length - 1]] = value;
    }

    function blankLike(value) {
        if (Array.isArray(value)) return [];
        if (value && typeof value === 'object') {
            return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, blankLike(child)]));
        }
        return '';
    }

    function renderHomepageField(value, path, key, parent) {
        if (Array.isArray(value)) {
            if (value.every(item => typeof item === 'string') &&
                (value.length > 0 || ['paragraphs', 'visaTypes', 'phones'].includes(key))) {
                const wrapper = make('label', 'homepage-editor-field');
                const separator = key === 'paragraphs' ? '\n' : ', ';
                wrapper.append(make('span', '', `${displayLabel(key)} (${key === 'paragraphs' ? 'one item per line' : 'comma-separated'})`));
                const input = document.createElement('textarea');
                input.value = value.join(separator);
                input.addEventListener('input', () => {
                    const parts = key === 'paragraphs' ? input.value.split(/\r?\n/) : input.value.split(',');
                    setAtPath(path, parts.map(item => item.trim()).filter(Boolean));
                });
                wrapper.append(input);
                parent.append(wrapper);
                return;
            }

            const list = make('div', 'homepage-editor-list');
            const isHeroImageList = path.length === 2 && path[0] === 'hero' && key === 'images';
            const listHeader = make('div');
            listHeader.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0 8px;color:rgba(255,255,255,.85);';
            listHeader.append(make('strong', '', `${displayLabel(key)} (${value.length}${isHeroImageList ? `/${HERO_IMAGE_LIMIT}` : ''})`));
            const add = button(isHeroImageList ? 'Add image' : 'Add item', 'btn-outline', () => {
                if (isHeroImageList && value.length >= HERO_IMAGE_LIMIT) return;
                const template = value[0] || listItemTemplates[key];
                if (!template) {
                    const message = `Cannot add a ${displayLabel(key)} entry because its fields are not configured.`;
                    const feedback = document.getElementById('homepageContentFeedback');
                    if (feedback) feedback.textContent = message;
                    if (typeof showToast === 'function') showToast(message, 'error');
                    return;
                }
                value.push(blankLike(template));
                renderSelectedHomepageFields();
            });
            if (isHeroImageList && value.length >= HERO_IMAGE_LIMIT) {
                add.disabled = true;
                add.title = `The hero supports up to ${HERO_IMAGE_LIMIT} images.`;
            }
            listHeader.append(add);
            list.append(listHeader);
            if (isHeroImageList) {
                list.append(make('p', 'homepage-editor-hint', 'Add up to three images. Upload one image per row; they will rotate automatically behind the hero text.'));
            }
            value.forEach((item, index) => {
                const row = document.createElement('details');
                row.className = 'homepage-editor-row';
                const summaryKey = item && typeof item === 'object'
                    ? ['title', 'name', 'label', 'value', 'day'].find(field => Object.prototype.hasOwnProperty.call(item, field))
                    : null;
                const fallbackTitle = `${isHeroImageList ? 'Image' : 'Item'} ${index + 1}`;
                const title = summaryKey ? item[summaryKey] || fallbackTitle : fallbackTitle;
                const summary = document.createElement('summary');
                const summaryLabel = make('span', 'homepage-editor-row-title', String(title));
                const rowHint = make('span', 'homepage-editor-row-hint');
                row.open = isHeroImageList || ['items', 'partnerships', 'universities', 'stories', 'team'].includes(key) ||
                    index === 0 || index === value.length - 1;
                rowHint.textContent = row.open ? 'Editing' : 'Click to edit';
                summary.append(summaryLabel, rowHint);
                row.addEventListener('toggle', () => {
                    rowHint.textContent = row.open ? 'Editing' : 'Click to edit';
                });
                const body = make('div', 'homepage-editor-row-body');
                const deleteButton = button(isHeroImageList ? 'Remove image' : 'Remove item', 'btn-danger', () => {
                    value.splice(index, 1);
                    renderSelectedHomepageFields();
                });
                body.append(deleteButton);
                if (item && typeof item === 'object' && !Array.isArray(item)) {
                    Object.entries(item).forEach(([childKey, childValue]) => {
                        renderHomepageField(childValue, path.concat(index, childKey), childKey, body);
                    });
                } else {
                    renderHomepageField(item, path.concat(index), `${key} ${index + 1}`, body);
                }
                row.append(summary, body);
                list.append(row);
            });
            parent.append(list);
            return;
        }

        if (value && typeof value === 'object') {
            const group = document.createElement('details');
            group.className = 'homepage-editor-group';
            group.open = path.length === 1;
            const summary = make('summary', '', displayLabel(key));
            const body = make('div', 'homepage-editor-fields');
            Object.entries(value).forEach(([childKey, childValue]) => {
                if (path[0] === 'hero' && path.length === 1 && childKey === 'imageUrl') return;
                renderHomepageField(childValue, path.concat(childKey), childKey, body);
            });
            group.append(summary, body);
            parent.append(group);
            return;
        }

        const wrapper = make('label', 'homepage-editor-field');
        wrapper.append(make('span', '', displayLabel(key)));
        const isImageUrl = /imageUrl$/i.test(key);
        const isVideoUrl = /videoUrl$/i.test(key);
        let updateMediaPreview = () => {};
        const isLong = typeof value === 'string' &&
            (value.length > 150 || ['description', 'quote', 'paragraphs', 'disclaimer', 'offer'].includes(key));
        const input = isLong ? document.createElement('textarea') : document.createElement('input');
        if (input.tagName === 'INPUT') input.type = /(?:url|imageUrl)$/i.test(key) ? 'url' : key === 'email' ? 'email' : 'text';
        input.value = value === undefined || value === null ? '' : String(value);
        input.addEventListener('input', () => {
            setAtPath(path, input.value);
            if (isImageUrl || isVideoUrl) updateMediaPreview();
            if (['title', 'name', 'label', 'value', 'day'].includes(path[path.length - 1])) {
                const summary = wrapper.closest('.homepage-editor-row')?.querySelector('.homepage-editor-row-title');
                if (summary) summary.textContent = input.value || `Item ${Number(path[path.length - 2]) + 1}`;
            }
        });
        wrapper.append(input);
        if (key === 'videoUrl') {
            wrapper.append(make('p', 'homepage-editor-hint', 'Upload an MP4 or WebM video (up to 60 MB) to show a video here instead of the image. Use Remove video to show the image again, or leave both empty to show text only.'));
        }
        if (isImageUrl || isVideoUrl) {
            const picker = document.createElement('input');
            picker.type = 'file';
            picker.accept = isVideoUrl ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp';
            picker.hidden = true;
            picker.setAttribute('aria-label', `Choose ${displayLabel(key).toLowerCase()} file`);
            const uploadLabel = isVideoUrl ? 'Upload video' : 'Upload image';
            const upload = button(uploadLabel, 'btn-outline', () => picker.click());
            const remove = button(isVideoUrl ? 'Remove video' : 'Remove image', 'btn-outline', () => {
                input.value = '';
                input.dispatchEvent(new Event('input', { bubbles: true }));
                updateMediaPreview();
            });
            const preview = document.createElement(isVideoUrl ? 'video' : 'img');
            if (isVideoUrl) {
                preview.controls = true;
                preview.muted = true;
                preview.setAttribute('playsinline', '');
            } else {
                preview.alt = `${displayLabel(key)} preview`;
            }
            preview.hidden = true;
            preview.style.cssText = 'display:block;max-width:min(100%,320px);max-height:150px;margin-top:10px;border-radius:8px;background:#fff;object-fit:contain;';
            updateMediaPreview = () => {
                const url = input.value.trim();
                remove.disabled = !url;
                if (!url) {
                    preview.hidden = true;
                    preview.removeAttribute('src');
                    return;
                }
                preview.src = /^(?:https?:|data:|blob:|\/)/i.test(url) ? url : `/${url.replace(/^\.?\//, '')}`;
                preview.hidden = false;
            };
            preview.addEventListener('error', () => { preview.hidden = true; });
            picker.addEventListener('change', async () => {
                const file = picker.files && picker.files[0];
                if (!file) return;
                upload.disabled = true;
                upload.textContent = 'Uploading…';
                try {
                    const form = new FormData();
                    form.append('file', file);
                    const result = await api(isVideoUrl ? 'site-content/video' : 'site-content/image', { method: 'POST', body: form });
                    input.value = result.url;
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    updateMediaPreview();
                    if (typeof showToast === 'function') showToast(isVideoUrl ? 'Video uploaded. Save homepage to publish it.' : 'Image uploaded. Save homepage to publish it.', 'success');
                } catch (error) {
                    if (typeof showToast === 'function') showToast(`Could not upload ${isVideoUrl ? 'video' : 'image'}: ${error.message}`, 'error');
                } finally {
                    upload.disabled = false;
                    upload.textContent = uploadLabel;
                    picker.value = '';
                }
            });
            wrapper.append(upload, remove, picker, preview);
            updateMediaPreview();
        }
        parent.append(wrapper);
    }

    function renderSelectedHomepageFields() {
        const category = document.getElementById('homepageContentCategory');
        const fields = document.getElementById('homepageContentFields');
        if (!category || !fields || !homepageContentState) return;
        fields.replaceChildren();
        const key = category.value;
        try {
            renderHomepageField(homepageContentState[key], [key], key, fields);
            return true;
        } catch (error) {
            console.error(`Could not render homepage section "${key}":`, error);
            fields.replaceChildren(make('p', 'homepage-editor-error', `Could not display this section: ${error.message}`));
            const feedback = document.getElementById('homepageContentFeedback');
            if (feedback) feedback.textContent = `Could not display ${displayLabel(key)}. Reload the content and try again.`;
            return false;
        }
    }

    async function loadHomepageContent() {
        const fields = document.getElementById('homepageContentFields');
        const feedback = document.getElementById('homepageContentFeedback');
        if (!fields) return;
        if (feedback) feedback.textContent = 'Loading homepage content…';
        try {
            const result = await api('site-content');
            homepageContentState = result.content;
            const category = document.getElementById('homepageContentCategory');
            let fieldsRendered;
            if (category) {
                category.replaceChildren();
                Object.keys(homepageContentState).forEach(key => {
                    const option = make('option', '', displayLabel(key));
                    option.value = key;
                    category.append(option);
                });
                fieldsRendered = renderSelectedHomepageFields();
            }
            if (feedback) {
                const savedMessage = result.updatedAt ? `Last saved: ${new Date(result.updatedAt).toLocaleString()}` : 'Showing starter content. Save to publish your first version.';
                const sectionName = category ? displayLabel(category.value) : 'the selected section';
                feedback.textContent = fieldsRendered === false ? `Could not display ${sectionName}. Reload the content and try again.` : savedMessage;
            }
        } catch (error) {
            if (feedback) feedback.textContent = `Could not load content: ${error.message}`;
        }
    }

    async function saveHomepageContent() {
        const feedback = document.getElementById('homepageContentFeedback');
        if (!document.getElementById('homepageContentFields')) return;
        try {
            if (!homepageContentState) throw new Error('Load homepage content before saving.');
            if (feedback) feedback.textContent = 'Saving homepage content…';
            const result = await api('site-content', { method: 'PUT', body: JSON.stringify({ content: homepageContentState }) });
            homepageContentState = result.content;
            const fieldsRendered = renderSelectedHomepageFields();
            if (feedback) feedback.textContent = fieldsRendered === false
                ? 'Changes saved, but this section could not be displayed. Reload the content to try again.'
                : 'Changes saved and published. Refresh the public homepage to see them.';
            if (typeof showToast === 'function') showToast('Homepage content saved.', 'success');
        } catch (error) {
            if (feedback) feedback.textContent = `Could not save content: ${error.message}`;
            if (typeof showToast === 'function') showToast(`Could not save homepage content: ${error.message}`, 'error');
        }
    }

    async function loadSubscribers() {
        const section = document.getElementById('newsletter-subscribers-section');
        if (!section) return;
        section.replaceChildren(make('div', 'section-header'));
        section.firstChild.append(make('h1', '', 'Newsletter subscribers'), button('Refresh', 'btn-outline', loadSubscribers));
        const status = make('p');
        status.style.color = 'rgba(255,255,255,.7)';
        status.textContent = 'Loading subscriber list…';
        section.append(status);
        try {
            const result = await api('newsletter-subscribers?limit=500');
            status.textContent = `${result.total} subscribers`;
            const wrapper = make('div', 'glass-container table-wrapper');
            const table = make('table', 'admin-table');
            const head = document.createElement('thead');
            const header = document.createElement('tr');
            ['Email', 'Status', 'Source', 'Subscribed', 'Action'].forEach(label => header.append(make('th', '', label)));
            head.append(header);
            const body = document.createElement('tbody');
            result.subscribers.forEach(subscriber => {
                const row = document.createElement('tr');
                [subscriber.email, subscriber.status, subscriber.source || 'website', subscriber.createdAt ? new Date(subscriber.createdAt).toLocaleString() : '—'].forEach(value => row.append(make('td', '', value)));
                const actionCell = document.createElement('td');
                const action = button(subscriber.status === 'active' ? 'Unsubscribe' : 'Reactivate', subscriber.status === 'active' ? 'btn-warning' : 'btn-success', async () => {
                    try {
                        await api(`newsletter-subscribers/${subscriber._id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: subscriber.status === 'active' ? 'unsubscribed' : 'active' })
                        });
                        loadSubscribers();
                    } catch (error) {
                        if (typeof showToast === 'function') showToast(`Could not update subscriber: ${error.message}`, 'error');
                    }
                });
                actionCell.append(action);
                row.append(actionCell);
                body.append(row);
            });
            table.append(head, body);
            wrapper.append(table);
            section.append(wrapper);
        } catch (error) {
            status.textContent = `Could not load subscribers: ${error.message}`;
        }
    }

    async function loadFraudReports() {
        const section = document.getElementById('fraud-reports-section');
        if (!section) return;
        section.replaceChildren(make('div', 'section-header'));
        section.firstChild.append(make('h1', '', 'Fraud reports'), button('Refresh', 'btn-outline', loadFraudReports));
        const status = make('p');
        status.style.color = 'rgba(255,255,255,.7)';
        status.textContent = 'Loading confidential reports…';
        section.append(status);
        try {
            const result = await api('fraud-reports?limit=200');
            status.textContent = `${result.total} confidential reports. Restrict access to authorized reviewers.`;
            const wrapper = make('div', 'glass-container table-wrapper');
            const table = make('table', 'admin-table');
            table.classList.add('fraud-reports-table');
            const tableStyle = document.createElement('style');
            tableStyle.textContent = '.fraud-reports-table select.glass-input{width:100%;min-width:140px;} .fraud-reports-table td{white-space:pre-line;vertical-align:top;}';
            section.append(tableStyle);
            const head = document.createElement('thead');
            const header = document.createElement('tr');
            ['Report', 'Received', 'Reporter', 'Incident', 'Summary & details', 'Status'].forEach(label => header.append(make('th', '', label)));
            head.append(header);
            const body = document.createElement('tbody');
            if (!result.reports.length) {
                const row = document.createElement('tr');
                row.append(make('td', '', 'No fraud reports have been submitted.'));
                row.firstChild.colSpan = 6;
                body.append(row);
            }
            result.reports.forEach(report => {
                const row = document.createElement('tr');
                row.append(
                    make('td', '', report.reportId),
                    make('td', '', report.createdAt ? new Date(report.createdAt).toLocaleString() : '—'),
                    make('td', '', report.anonymousReport ? 'Anonymous' : `${report.reporterName || ''}\n${report.reporterEmail || ''}`),
                    make('td', '', `${report.incidentCountry || ''}${report.incidentCity ? `, ${report.incidentCity}` : ''}\n${report.suspectName || ''}`),
                    make('td', '', `${report.complaintSummary || ''}\n\n${report.detailedDescription || ''}${report.evidenceDetails ? `\n\nEvidence details: ${report.evidenceDetails}` : ''}`),
                    document.createElement('td')
                );
                const select = document.createElement('select');
                select.className = 'glass-input';
                ['new', 'reviewing', 'referred', 'closed'].forEach(value => {
                    const option = make('option', '', value);
                    option.value = value;
                    option.selected = report.status === value;
                    select.append(option);
                });
                let currentStatus = report.status;
                select.addEventListener('change', async () => {
                    const nextStatus = select.value;
                    select.disabled = true;
                    try {
                        await api(`fraud-reports/${report._id}`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) });
                        currentStatus = nextStatus;
                        if (typeof showToast === 'function') showToast(`Report ${report.reportId} updated.`, 'success');
                    } catch (error) {
                        select.value = currentStatus;
                        console.error(`Could not update fraud report ${report.reportId}:`, error);
                        if (typeof showToast === 'function') showToast(`Could not update report: ${error.message}`, 'error');
                    } finally {
                        select.disabled = false;
                    }
                });
                row.lastChild.append(select);
                body.append(row);
            });
            table.append(head, body);
            wrapper.append(table);
            section.append(wrapper);
        } catch (error) {
            status.textContent = `Could not load reports: ${error.message}`;
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const sections = addSectionNavigation();
        if (!sections) return;
        buildContentSection(sections.content);
        buildPaymentSettingsSection(sections.payments);
    });
})();
