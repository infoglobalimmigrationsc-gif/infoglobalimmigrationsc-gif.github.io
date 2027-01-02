const test = require('node:test');
const assert = require('node:assert/strict');
const {
    APPLICATION_STATUSES,
    normalizeApplicationStatus,
    buildStatusUpdate,
    reviewDocument
} = require('../application-workflow');

test('validates application statuses and exposes labels', () => {
    assert.ok(APPLICATION_STATUSES.some(status => status.key === 'approved'));
    assert.ok(APPLICATION_STATUSES.some(status => status.key === 'admission'));
    assert.ok(APPLICATION_STATUSES.some(status => status.key === 'visa_processing'));
    assert.equal(normalizeApplicationStatus('  Visa_Processing '), 'visa_processing');
    assert.equal(normalizeApplicationStatus('nonsense'), null);
    assert.equal(normalizeApplicationStatus(''), null);
});

test('approving an application completes review and approval stages and notifies the applicant', () => {
    const update = buildStatusUpdate(
        { status: 'admission', applicationStages: { review: { completed: true, status: 'completed', completedAt: '2026-01-01T00:00:00.000Z' } } },
        { status: 'approved', note: 'Visa stamped', actor: 'admin@test', now: '2026-02-02T00:00:00.000Z', notificationId: 'n1' }
    );

    assert.equal(update.status, 'approved');
    assert.equal(update.set.status, 'approved');
    assert.equal(update.set.decisionNote, 'Visa stamped');
    assert.equal(update.set.approvedAt, '2026-02-02T00:00:00.000Z');
    assert.deepEqual(update.set['applicationStages.review'], { completed: true, status: 'completed', completedAt: '2026-01-01T00:00:00.000Z' });
    assert.deepEqual(update.set['applicationStages.approval'], { completed: true, status: 'completed', completedAt: '2026-02-02T00:00:00.000Z' });
    assert.equal(update.notification.title, 'Visa approved');
    assert.equal(update.notification.message, 'Congratulations — your visa has been approved. Note: Visa stamped');
    assert.equal(update.notification.read, false);
    assert.equal(update.applicantStatus, 'Approved');
    assert.equal(update.timeline.event, 'Status changed to Visa approved');
});

test('rejecting an application records the reason and marks the approval stage rejected', () => {
    const update = buildStatusUpdate({}, { status: 'rejected', note: 'Documents incomplete', now: '2026-02-02T00:00:00.000Z' });

    assert.equal(update.set.rejectionReason, 'Documents incomplete');
    assert.equal(update.set.rejectedAt, '2026-02-02T00:00:00.000Z');
    assert.deepEqual(update.set['applicationStages.approval'], { completed: false, status: 'rejected' });
    assert.equal(update.notification.title, 'Application not approved');
    assert.equal(update.notification.message, 'Your application was not approved at this time. Note: Documents incomplete');
    assert.equal(update.applicantStatus, 'Rejected');
});

test('moving to visa processing starts the approval stage', () => {
    const update = buildStatusUpdate({}, { status: 'visa_processing', now: '2026-02-02T00:00:00.000Z' });

    assert.equal(update.set['applicationStages.review'].completed, true);
    assert.deepEqual(update.set['applicationStages.approval'], { completed: false, status: 'in_progress', startedAt: '2026-02-02T00:00:00.000Z' });
    assert.equal(update.set.rejectionReason, '');
    assert.equal(update.applicantStatus, 'Visa Processing');
});

test('rejects unknown statuses', () => {
    assert.equal(buildStatusUpdate({}, { status: 'hacked' }), null);
});

test('reviews a single document entry and builds a notification', () => {
    const documents = {
        passport: { fileId: 'f1', fileName: 'passport.pdf', status: 'pending_review' },
        other_documents: [{ fileId: 'f2', fileName: 'a.pdf', status: 'pending_review' }]
    };

    const review = reviewDocument(documents, { docType: 'passport', fileId: 'f1', status: 'approved', note: 'Clear copy', actor: 'admin@test', now: '2026-02-02T00:00:00.000Z', notificationId: 'n2' });

    assert.equal(review.documents.passport.status, 'approved');
    assert.equal(review.documents.passport.reviewNote, 'Clear copy');
    assert.equal(review.documents.passport.reviewedBy, 'admin@test');
    assert.equal(review.documents.other_documents[0].status, 'pending_review');
    assert.equal(documents.passport.status, 'pending_review');
    assert.equal(review.notification.title, 'Document approved');
    assert.equal(review.notification.message, 'Passport was approved. Note: Clear copy');
});

test('reviews an entry inside a multi-file document list and rejects unknown files', () => {
    const documents = {
        other_documents: [
            { fileId: 'f2', fileName: 'a.pdf', status: 'pending_review' },
            { fileId: 'f3', fileName: 'b.pdf', status: 'pending_review' }
        ]
    };

    const review = reviewDocument(documents, { docType: 'other_documents', fileId: 'f3', status: 'rejected', note: 'Unreadable' });
    assert.equal(review.documents.other_documents[1].status, 'rejected');
    assert.equal(review.documents.other_documents[0].status, 'pending_review');
    assert.equal(review.notification.title, 'Document needs attention');

    assert.equal(reviewDocument(documents, { docType: 'passport', fileId: 'missing', status: 'approved' }), null);
    assert.equal(reviewDocument(documents, { docType: 'passport', fileId: 'f1', status: 'bogus' }), null);
});
