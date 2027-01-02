const test = require('node:test');
const assert = require('node:assert/strict');
const { receiptMatchesPayment, planLegacyReceiptBackfill } = require('../payment-receipts');

function legacyApplication() {
    return {
        uid: 'user_1',
        personalInfo: { name: 'Ada Applicant', email: 'ada@example.com' },
        paymentReceipt: {
            receiptUrl: 'https://files.example/receipt.png',
            uploadedAt: '2026-08-16T10:00:00.000Z',
            verifiedAt: '2026-08-16T12:00:00.000Z',
            verifiedBy: 'admin@globalimmigrationsc.com',
            status: 'verified',
            amount: 500
        },
        payments: [
            { amount: 500, status: 'pending', description: 'Payment receipt uploaded: $500.00', receiptUrl: 'https://files.example/receipt.png' },
            { amount: 500, status: 'completed', description: 'Payment confirmed by admin. Amount: $500.00', receiptUrl: 'https://files.example/receipt.png' }
        ]
    };
}

test('matches legacy receipts by URL and current receipts by payment intent', () => {
    assert.equal(receiptMatchesPayment({ receiptUrl: 'a.png' }, { receiptUrl: 'a.png' }), true);
    assert.equal(receiptMatchesPayment({ receiptUrl: 'b.png' }, { receiptUrl: 'a.png' }), false);
    assert.equal(receiptMatchesPayment({ receiptUrl: 'a.png' }, { receiptUrl: '', paymentIntentId: 'intent-1' }), false);
    assert.equal(receiptMatchesPayment({ paymentIntentId: 'intent-1' }, { paymentIntentId: 'intent-1' }), true);
});

test('issues an official receipt for a legacy confirmed payment and drops stale pending rows', () => {
    const plan = planLegacyReceiptBackfill(legacyApplication(), 'GISC-20260816-TEST', '2026-08-16T12:00:00.000Z');

    assert.equal(plan.receipt.status, 'verified');
    assert.equal(plan.receipt.officialReceipt.number, 'GISC-20260816-TEST');
    assert.equal(plan.receipt.officialReceipt.amount, 500);
    assert.equal(plan.receipt.officialReceipt.applicantName, 'Ada Applicant');
    assert.equal(plan.receipt.officialReceipt.issuedAt, '2026-08-16T12:00:00.000Z');
    assert.equal(plan.payments.length, 1);
    assert.equal(plan.payments[0].status, 'completed');
    assert.equal(plan.payments[0].receiptNumber, 'GISC-20260816-TEST');
    assert.equal(plan.payments[0].officialReceipt.number, 'GISC-20260816-TEST');
});

test('adds a completed payment record when a legacy receipt has none', () => {
    const application = legacyApplication();
    application.payments = [];
    const plan = planLegacyReceiptBackfill(application, 'GISC-20260816-TEST', '2026-08-16T12:00:00.000Z');

    assert.equal(plan.payments.length, 1);
    assert.equal(plan.payments[0].status, 'completed');
    assert.equal(plan.payments[0].amount, 500);
    assert.equal(plan.payments[0].receiptUrl, 'https://files.example/receipt.png');
});

test('skips receipts that already have an official receipt or are not verified', () => {
    const issued = legacyApplication();
    issued.paymentReceipt.officialReceipt = { number: 'GISC-EXISTING' };
    assert.equal(planLegacyReceiptBackfill(issued, 'GISC-NEW', '2026-08-16T12:00:00.000Z'), null);

    const pending = legacyApplication();
    pending.paymentReceipt.status = 'pending_verification';
    assert.equal(planLegacyReceiptBackfill(pending, 'GISC-NEW', '2026-08-16T12:00:00.000Z'), null);

    const free = legacyApplication();
    free.paymentReceipt.amount = 0;
    assert.equal(planLegacyReceiptBackfill(free, 'GISC-NEW', '2026-08-16T12:00:00.000Z'), null);
});
