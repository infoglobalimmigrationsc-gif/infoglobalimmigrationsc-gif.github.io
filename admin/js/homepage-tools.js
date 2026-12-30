(function () {
    'use strict';
    let homepageContentState = null;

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
            subscribers: document.getElementById('newsletter-subscribers-section'),
            reports: document.getElementById('fraud-reports-section')
        };
    }

    function buildContentSection(section) {
        section.innerHTML = '';
        const style = document.createElement('style');
        style.textContent = `
            .homepage-editor-select{max-width:420px;margin:12px 0 18px}
            .homepage-editor-group{border:1px solid rgba(255,255,255,.13);border-radius:10px;padding:14px 16px;margin:10px 0;background:rgba(255,255,255,.035)}
            .homepage-editor-group>summary{cursor:pointer;color:#fff;font-weight:650}
            .homepage-editor-fields{padding-top:12px}
            .homepage-editor-field{display:block;margin:10px 0 16px}
            .homepage-editor-field>span{display:block;margin-bottom:6px;color:rgba(255,255,255,.86);font-size:.84rem;font-weight:600}
            .homepage-editor-field input,.homepage-editor-field textarea{width:100%;padding:10px 12px;border:1px solid rgba(255,255,255,.2);border-radius:7px;background:rgba(255,255,255,.96);color:#20232a}
            .homepage-editor-field textarea{min-height:84px;resize:vertical;line-height:1.55}
            .homepage-editor-list{margin:8px 0 15px}
            .homepage-editor-row{border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:10px 12px;margin:8px 0;background:rgba(0,0,0,.1)}
            .homepage-editor-row>summary{cursor:pointer;color:rgba(255,255,255,.9);font-size:.88rem;font-weight:600}
            .homepage-editor-row-body{padding-top:6px}
        `;
        style.id = 'homepageToolsStyles';
        const header = make('div', 'section-header');
        header.append(make('h1', '', 'Homepage content & booking links'));
        const reload = button('Reload', 'btn-outline', loadHomepageContent);
        header.append(reload);
        const description = make('p', '', 'Choose a content area to edit. Update text, links, photos, and list items, then save to publish the homepage. Lists support adding and removing entries.');
        description.style.cssText = 'color:rgba(255,255,255,.72);line-height:1.6;margin:0 0 16px;';
        const category = document.createElement('select');
        category.id = 'homepageContentCategory';
        category.className = 'glass-input homepage-editor-select';
        category.setAttribute('aria-label', 'Homepage content area');
        const fields = make('div');
        fields.id = 'homepageContentFields';
        const advanced = document.createElement('details');
        advanced.className = 'homepage-editor-group';
        const advancedSummary = make('summary', '', 'Advanced: edit full homepage content JSON');
        const editor = document.createElement('textarea');
        editor.id = 'homepageContentJson';
        editor.spellcheck = false;
        editor.setAttribute('aria-label', 'Advanced homepage content JSON');
        editor.style.cssText = 'display:block;width:100%;min-height:45vh;margin-top:12px;padding:16px;border:1px solid rgba(255,255,255,.15);border-radius:10px;background:#111827;color:#f8fafc;font:13px/1.6 Consolas,monospace;resize:vertical;tab-size:2;';
        advanced.append(advancedSummary, editor);
        const feedback = make('p');
        feedback.id = 'homepageContentFeedback';
        feedback.setAttribute('role', 'status');
        feedback.style.cssText = 'color:rgba(255,255,255,.8);min-height:24px;margin-top:12px;';
        const actions = make('div');
        actions.style.cssText = 'display:flex;gap:10px;justify-content:flex-end;margin-top:12px;';
        actions.append(button('Save homepage', 'btn-primary', saveHomepageContent));
        section.append(style, header, description, category, fields, advanced, actions, feedback);
        category.addEventListener('change', renderSelectedHomepageFields);
    }

    function displayLabel(value) {
        return value.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ')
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

    function syncAdvancedEditor() {
        const editor = document.getElementById('homepageContentJson');
        if (editor && homepageContentState) editor.value = JSON.stringify(homepageContentState, null, 2);
    }

    function renderHomepageField(value, path, key, parent) {
        if (Array.isArray(value)) {
            if (value.every(item => typeof item === 'string') &&
                (value.length > 0 || ['paragraphs', 'visaTypes'].includes(key))) {
                const wrapper = make('label', 'homepage-editor-field');
                const separator = key === 'paragraphs' ? '\n' : ', ';
                wrapper.append(make('span', '', `${displayLabel(key)} (${key === 'paragraphs' ? 'one item per line' : 'comma-separated'})`));
                const input = document.createElement('textarea');
                input.value = value.join(separator);
                input.addEventListener('input', () => {
                    const parts = key === 'paragraphs' ? input.value.split(/\r?\n/) : input.value.split(',');
                    setAtPath(path, parts.map(item => item.trim()).filter(Boolean));
                    syncAdvancedEditor();
                });
                wrapper.append(input);
                parent.append(wrapper);
                return;
            }

            const list = make('div', 'homepage-editor-list');
            const listHeader = make('div');
            listHeader.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0 8px;color:rgba(255,255,255,.85);';
            listHeader.append(make('strong', '', `${displayLabel(key)} (${value.length})`));
            const add = button('Add item', 'btn-outline', () => {
                value.push(blankLike(value[0] || {}));
                syncAdvancedEditor();
                renderSelectedHomepageFields();
            });
            listHeader.append(add);
            list.append(listHeader);
            value.forEach((item, index) => {
                const row = document.createElement('details');
                row.className = 'homepage-editor-row';
                const title = item && typeof item === 'object'
                    ? (item.title || item.name || item.label || item.value || `Item ${index + 1}`)
                    : `Item ${index + 1}`;
                const summary = make('summary', '', String(title));
                const body = make('div', 'homepage-editor-row-body');
                const deleteButton = button('Remove item', 'btn-danger', () => {
                    value.splice(index, 1);
                    syncAdvancedEditor();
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
                renderHomepageField(childValue, path.concat(childKey), childKey, body);
            });
            group.append(summary, body);
            parent.append(group);
            return;
        }

        const wrapper = make('label', 'homepage-editor-field');
        wrapper.append(make('span', '', displayLabel(key)));
        const isLong = typeof value === 'string' &&
            (value.length > 150 || ['description', 'quote', 'paragraphs', 'disclaimer', 'offer'].includes(key));
        const input = isLong ? document.createElement('textarea') : document.createElement('input');
        if (input.tagName === 'INPUT') input.type = /(?:url|imageUrl)$/i.test(key) ? 'url' : 'text';
        input.value = value === undefined || value === null ? '' : String(value);
        input.addEventListener('input', () => {
            setAtPath(path, input.value);
            syncAdvancedEditor();
            if (isImageUrl) updateImagePreview();
            if (path.length > 1 && path[path.length - 1] === 'title') {
                const summary = wrapper.closest('.homepage-editor-row')?.querySelector(':scope > summary');
                if (summary) summary.textContent = input.value || `Item ${Number(path[path.length - 2]) + 1}`;
            }
        });
        wrapper.append(input);
        const isImageUrl = /imageUrl$/i.test(key);
        if (isImageUrl) {
            const picker = document.createElement('input');
            picker.type = 'file';
            picker.accept = 'image/jpeg,image/png,image/webp';
            picker.hidden = true;
            picker.setAttribute('aria-label', `Choose ${displayLabel(key).toLowerCase()} file`);
            const upload = button('Upload image', 'btn-outline', () => picker.click());
            const preview = document.createElement('img');
            preview.alt = `${displayLabel(path[path.length - 2] || key)} preview`;
            preview.hidden = true;
            preview.style.cssText = 'display:block;max-width:min(100%,320px);max-height:150px;margin-top:10px;border-radius:8px;background:#fff;object-fit:contain;';
            const updateImagePreview = () => {
                const url = input.value.trim();
                if (!url) {
                    preview.hidden = true;
                    preview.removeAttribute('src');
                    return;
                }
                preview.src = url;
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
                    const result = await api('site-content/image', { method: 'POST', body: form });
                    input.value = result.url;
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    if (typeof showToast === 'function') showToast('Image uploaded. Save homepage to publish it.', 'success');
                } catch (error) {
                    if (typeof showToast === 'function') showToast(`Could not upload image: ${error.message}`, 'error');
                } finally {
                    upload.disabled = false;
                    upload.textContent = 'Upload image';
                    picker.value = '';
                }
            });
            wrapper.append(upload, picker, preview);
            updateImagePreview();
        }
        parent.append(wrapper);
    }

    function renderSelectedHomepageFields() {
        const category = document.getElementById('homepageContentCategory');
        const fields = document.getElementById('homepageContentFields');
        if (!category || !fields || !homepageContentState) return;
        fields.replaceChildren();
        const key = category.value;
        renderHomepageField(homepageContentState[key], [key], key, fields);
    }

    async function loadHomepageContent() {
        const editor = document.getElementById('homepageContentJson');
        const feedback = document.getElementById('homepageContentFeedback');
        if (!editor) return;
        if (feedback) feedback.textContent = 'Loading homepage content…';
        try {
            const result = await api('site-content');
            homepageContentState = result.content;
            editor.value = JSON.stringify(homepageContentState, null, 2);
            const category = document.getElementById('homepageContentCategory');
            if (category) {
                category.replaceChildren();
                Object.keys(homepageContentState).forEach(key => {
                    const option = make('option', '', displayLabel(key));
                    option.value = key;
                    category.append(option);
                });
                renderSelectedHomepageFields();
            }
            if (feedback) feedback.textContent = result.updatedAt ? `Last saved: ${new Date(result.updatedAt).toLocaleString()}` : 'Showing starter content. Save to publish your first version.';
        } catch (error) {
            if (feedback) feedback.textContent = `Could not load content: ${error.message}`;
        }
    }

    async function saveHomepageContent() {
        const editor = document.getElementById('homepageContentJson');
        const feedback = document.getElementById('homepageContentFeedback');
        if (!editor) return;
        try {
            const advanced = editor.closest('details');
            if (advanced && advanced.open) homepageContentState = JSON.parse(editor.value);
            if (!homepageContentState) throw new Error('Load homepage content before saving.');
            if (feedback) feedback.textContent = 'Saving homepage content…';
            const result = await api('site-content', { method: 'PUT', body: JSON.stringify({ content: homepageContentState }) });
            homepageContentState = result.content;
            editor.value = JSON.stringify(homepageContentState, null, 2);
            renderSelectedHomepageFields();
            if (feedback) feedback.textContent = 'Homepage content saved. Refresh the public site to see the update.';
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
            const head = document.createElement('thead');
            const header = document.createElement('tr');
            ['Report', 'Received', 'Reporter', 'Incident', 'Summary & details', 'Status'].forEach(label => header.append(make('th', '', label)));
            head.append(header);
            const body = document.createElement('tbody');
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
                select.addEventListener('change', async () => {
                    try {
                        await api(`fraud-reports/${report._id}`, { method: 'PATCH', body: JSON.stringify({ status: select.value }) });
                        if (typeof showToast === 'function') showToast(`Report ${report.reportId} updated.`, 'success');
                    } catch (error) {
                        if (typeof showToast === 'function') showToast(`Could not update report: ${error.message}`, 'error');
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
    });
})();
