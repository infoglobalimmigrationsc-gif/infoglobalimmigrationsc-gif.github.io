function receiptMatchesPayment(payment, receipt) {
    if (!payment || !receipt) return false;
    if (!receipt.paymentIntentId) {
        return Boolean(receipt.receiptUrl) && payment.receiptUrl === receipt.receiptUrl;
    }
    return payment.paymentIntentId === receipt.paymentIntentId;
}

function buildOfficialReceipt(application, receipt, payment, number, issuedAt) {
    const amount = Number(receipt.amount) || Number(payment && payment.amount) || 0;
    const serviceName = receipt.serviceName || (payment && payment.serviceName) || (payment && payment.description) || 'Application payment';
    const installmentLabel = receipt.installmentLabel || (payment && payment.installmentLabel) || 'Payment';
    const info = application.personalInfo || {};
    return {
        number,
        issuedAt: receipt.verifiedAt || receipt.uploadedAt || issuedAt,
        amount,
        currency: receipt.currency || (payment && payment.currency) || 'USD',
        serviceName,
        installmentLabel,
        paymentMethod: (receipt.paymentMethod && receipt.paymentMethod.name) || (payment && payment.paymentMethod && payment.paymentMethod.name) || '',
        applicantName: info.name || application.applicantName || application.name || 'Applicant',
        applicantEmail: info.email || application.email || ''
    };
}

// Plans an official receipt for payments confirmed before digital receipts existed.
// The old confirmation flow left duplicate pending records behind; those are dropped.
function planLegacyReceiptBackfill(application, receiptNumber, issuedAt) {
    const receipt = application && application.paymentReceipt;
    if (!receipt || receipt.status !== 'verified' || receipt.officialReceipt) return null;
    const amount = Number(receipt.amount) || 0;
    if (!Number.isFinite(amount) || amount <= 0) return null;

    const payments = Array.isArray(application.payments) ? application.payments.slice() : [];
    const matchingIndexes = [];
    payments.forEach((payment, index) => {
        if (receiptMatchesPayment(payment, receipt)) matchingIndexes.push(index);
    });
    const completedIndex = matchingIndexes.find((index) => payments[index] && payments[index].status === 'completed');
    const completedPayment = completedIndex === undefined ? null : payments[completedIndex];
    const sourcePayment = completedPayment || (matchingIndexes.length ? payments[matchingIndexes[0]] : null);
    const officialReceipt = buildOfficialReceipt(application, receipt, sourcePayment, receiptNumber, issuedAt);

    const dropIndexes = new Set(matchingIndexes.filter((index) => index !== completedIndex));
    const nextPayments = payments.filter((_, index) => !dropIndexes.has(index));
    if (completedPayment) {
        const position = nextPayments.indexOf(completedPayment);
        nextPayments[position] = { ...completedPayment, officialReceipt, receiptNumber };
    } else {
        nextPayments.push({
            amount: officialReceipt.amount,
            currency: officialReceipt.currency,
            status: 'completed',
            description: `${officialReceipt.serviceName} — ${officialReceipt.installmentLabel}`,
            receiptUrl: receipt.receiptUrl || '',
            confirmedAt: officialReceipt.issuedAt,
            confirmedBy: receipt.verifiedBy || 'admin',
            officialReceipt,
            receiptNumber
        });
    }

    return {
        officialReceipt,
        payments: nextPayments,
        receipt: { ...receipt, officialReceipt }
    };
}

module.exports = { receiptMatchesPayment, buildOfficialReceipt, planLegacyReceiptBackfill };
