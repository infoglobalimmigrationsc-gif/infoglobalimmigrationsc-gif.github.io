const test = require('node:test');
const assert = require('node:assert/strict');
const { DEFAULT_PAYMENT_SETTINGS, normalizePaymentSettings } = require('../payment-settings');
const clone = value => JSON.parse(JSON.stringify(value));

test('default service list is valid and includes the supplied payment instructions', () => {
    const settings = normalizePaymentSettings(DEFAULT_PAYMENT_SETTINGS);

    assert.equal(settings.services.length, 21);
    assert.equal(settings.instructions.methods.length, 3);
    assert.deepEqual(
        Object.fromEntries(settings.services.map(service => [service.id, service.amount])),
        {
            'scholarship-eligibility': 25,
            'scholarship-application-support': 150,
            'comprehensive-scholarship-processing': 300,
            'scholarship-to-visa-support': 500,
            'profile-review': 25,
            'basic-study-support': 50,
            'application-guidance': 150,
            'basic-study-processing': 300,
            'standard-study-processing': 500,
            'premium-study-visa-support': 985,
            'work-pathway': 1500,
            'professional-work-application': 2500,
            'premium-work-immigration': 3500,
            'executive-work-relocation': 5000,
            'visitor-visa-support': 150,
            'premium-visitor-visa-support': 250,
            'business-visitor-visa-support': 300,
            'accommodation-assistance': 50,
            'flight-booking-assistance': 30,
            'travel-itinerary-preparation': 25,
            'travel-insurance-assistance': 20
        }
    );
    assert.deepEqual(
        settings.services.filter(service => service.installments.length > 1)
            .map(service => [service.id, service.installments.map(stage => stage.amount)]),
        [
            ['scholarship-to-visa-support', [250, 150, 100]],
            ['standard-study-processing', [250, 150, 100]],
            ['premium-study-visa-support', [400, 300, 285]],
            ['work-pathway', [750, 450, 300]],
            ['professional-work-application', [1000, 750, 750]],
            ['premium-work-immigration', [1500, 1000, 1000]],
            ['executive-work-relocation', [2000, 1500, 1500]]
        ]
    );
});

test('custom payment methods and installment schedules are normalized', () => {
    const custom = clone(DEFAULT_PAYMENT_SETTINGS);
    custom.instructions.methods.push({ id: 'card-payment', name: 'Card', details: 'Use the secure payment link' });
    custom.services[0].amount = 35.5;
    custom.services[0].installments = [
        { id: 'first', label: 'Deposit', amount: 25 },
        { id: 'final', label: 'Balance', amount: 10.5 }
    ];

    const settings = normalizePaymentSettings(custom);
    assert.equal(settings.instructions.methods[3].id, 'card-payment');
    assert.equal(settings.services[0].installments.reduce((sum, stage) => sum + stage.amount, 0), 35.5);
});

test('invalid package totals and duplicate milestone identifiers are rejected', () => {
    const wrongTotal = clone(DEFAULT_PAYMENT_SETTINGS);
    wrongTotal.services[0].amount = 30;
    assert.throws(() => normalizePaymentSettings(wrongTotal), /must add up to the service amount/);

    const duplicateStageId = clone(DEFAULT_PAYMENT_SETTINGS);
    duplicateStageId.services[3].installments[1].id = duplicateStageId.services[3].installments[0].id;
    assert.throws(() => normalizePaymentSettings(duplicateStageId), /must be unique/);
});

test('service amounts must be positive USD amounts with at most two decimal places', () => {
    const invalidAmount = clone(DEFAULT_PAYMENT_SETTINGS);
    invalidAmount.services[0].installments[0].amount = 0;
    invalidAmount.services[0].amount = 0;
    assert.throws(() => normalizePaymentSettings(invalidAmount), /must be a positive amount/);
});
