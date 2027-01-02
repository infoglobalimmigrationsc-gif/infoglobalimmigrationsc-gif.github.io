const APPLICATION_STATUSES = [
    { key: 'draft', label: 'Draft' },
    { key: 'submitted', label: 'Submitted' },
    { key: 'pending_review', label: 'Pending review' },
    { key: 'under_review', label: 'Under review' },
    { key: 'admission', label: 'Admission' },
    { key: 'visa_processing', label: 'Visa processing' },
    { key: 'approved', label: 'Visa approved' },
    { key: 'rejected', label: 'Rejected' }
];
const STATUS_KEYS = APPLICATION_STATUSES.map(status => status.key);
const STATUS_LABELS = Object.fromEntries(APPLICATION_STATUSES.map(status => [status.key, status.label]));
const DOCUMENT_STATUSES = ['approved', 'rejected', 'pending_review'];

const APPLICANT_STATUS_BY_KEY = {
    submitted: 'Submitted',
    under_review: 'Under Review',
    admission: 'Admission',
    visa_processing: 'Visa Processing',
    approved: 'Approved',
    rejected: 'Rejected'
};

const NOTIFICATION_CONTENT = {
    submitted: { icon: 'fa-paper-plane', title: 'Application submitted', message: 'Your application has been marked as submitted and is waiting for review.' },
    pending_review: { icon: 'fa-hourglass-half', title: 'Application pending review', message: 'Your application is queued for review by our team.' },
    under_review: { icon: 'fa-search', title: 'Application under review', message: 'Our team is now reviewing your application and documents.' },
    admission: { icon: 'fa-university', title: 'Admission stage', message: 'Great progress — your application has reached the admission stage.' },
    visa_processing: { icon: 'fa-passport', title: 'Visa processing', message: 'Your application is now in the visa processing stage.' },
    approved: { icon: 'fa-award', title: 'Visa approved', message: 'Congratulations — your visa has been approved.' },
    rejected: { icon: 'fa-times-circle', title: 'Application not approved', message: 'Your application was not approved at this time.' }
};

function applicationStatusLabel(status) {
    return STATUS_LABELS[status] || (status ? String(status).replace(/_/g, ' ') : 'Draft');
}

function normalizeApplicationStatus(value) {
    const status = String(value || '').trim().toLowerCase();
    return STATUS_KEYS.includes(status) ? status : null;
}

function documentLabel(docType) {
    return String(docType || 'document').replace(/_/g, ' ').replace(/\b\w/g, character => character.toUpperCase());
}

function buildStatusUpdate(application, options) {
    const status = normalizeApplicationStatus(options && options.status);
    if (!status) return null;
    const now = options.now || new Date().toISOString();
    const actor = options.actor || 'admin';
    const note = String(options.note || '').trim();
    const label = applicationStatusLabel(status);
    const stages = (application && application.applicationStages) || {};
    const reviewCompletedAt = stages.review && stages.review.completedAt;

    const set = {
        status,
        stage: status,
        statusUpdatedAt: now,
        statusUpdatedBy: actor,
        decisionNote: note,
        rejectionReason: status === 'rejected' ? note : ''
    };

    if (status === 'under_review') {
        set['applicationStages.review'] = { completed: false, status: 'in_progress', startedAt: now };
    }
    if (status === 'admission' || status === 'visa_processing' || status === 'approved') {
        set['applicationStages.review'] = { completed: true, status: 'completed', completedAt: reviewCompletedAt || now };
    }
    if (status === 'visa_processing') {
        set['applicationStages.approval'] = { completed: false, status: 'in_progress', startedAt: now };
    }
    if (status === 'approved') {
        set['applicationStages.approval'] = { completed: true, status: 'completed', completedAt: now };
        set.approvedAt = now;
    }
    if (status === 'rejected') {
        set['applicationStages.approval'] = { completed: false, status: 'rejected' };
        set.rejectedAt = now;
    }

    const content = NOTIFICATION_CONTENT[status] || {
        icon: 'fa-bell',
        title: `Application status: ${label}`,
        message: `Your application status is now ${label}.`
    };
    const notification = {
        id: options.notificationId || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: content.title,
        message: note ? `${content.message} Note: ${note}` : content.message,
        icon: content.icon,
        read: false,
        createdAt: now
    };

    return {
        status,
        label,
        set,
        timeline: {
            event: `Status changed to ${label}`,
            description: note ? `${label} — ${note}` : `Application moved to ${label} by ${actor}`,
            date: now,
            actor
        },
        notification,
        applicantStatus: APPLICANT_STATUS_BY_KEY[status] || null
    };
}

function reviewDocument(documents, options) {
    const docType = String((options && options.docType) || '');
    const fileId = String((options && options.fileId) || '');
    const status = String((options && options.status) || '');
    if (!DOCUMENT_STATUSES.includes(status) || !docType || !fileId) return null;

    const source = documents && typeof documents === 'object' ? documents : {};
    const now = options.now || new Date().toISOString();
    const actor = options.actor || 'admin';
    const note = String(options.note || '').trim();
    const mark = entry => ({ ...entry, status, reviewedAt: now, reviewedBy: actor, reviewNote: note });

    const docs = { ...source };
    const current = docs[docType];
    let updated = null;

    if (Array.isArray(current)) {
        docs[docType] = current.map(entry => {
            if (entry && String(entry.fileId || '') === fileId) {
                updated = mark(entry);
                return updated;
            }
            return entry;
        });
    } else if (current && typeof current === 'object' && String(current.fileId || '') === fileId) {
        updated = mark(current);
        docs[docType] = updated;
    }
    if (!updated) return null;

    const content = status === 'approved'
        ? { icon: 'fa-file-circle-check', title: 'Document approved', message: `${documentLabel(docType)} was approved.` }
        : status === 'rejected'
            ? { icon: 'fa-file-circle-xmark', title: 'Document needs attention', message: `${documentLabel(docType)} was rejected. Please upload a corrected copy.` }
            : { icon: 'fa-file-alt', title: 'Document submitted for review', message: `${documentLabel(docType)} is waiting for review.` };

    return {
        docType,
        status,
        document: updated,
        documents: docs,
        timeline: {
            event: `Document ${status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'submitted'}`,
            description: note ? `${documentLabel(docType)} — ${note}` : `${documentLabel(docType)} marked as ${status.replace('_', ' ')}`,
            date: now,
            actor
        },
        notification: {
            id: options.notificationId || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            title: content.title,
            message: note ? `${content.message} Note: ${note}` : content.message,
            icon: 'fa-file-alt',
            read: false,
            createdAt: now
        }
    };
}

module.exports = {
    APPLICATION_STATUSES,
    DOCUMENT_STATUSES,
    applicationStatusLabel,
    normalizeApplicationStatus,
    buildStatusUpdate,
    reviewDocument
};
