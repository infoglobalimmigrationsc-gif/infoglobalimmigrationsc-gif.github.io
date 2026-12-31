(function (root, factory) {
    const settings = factory();
    if (typeof module === 'object' && module.exports) module.exports = settings;
    if (root) root.GISC_PAYMENT_SETTINGS = settings;
})(typeof window !== 'undefined' ? window : null, function () {
    'use strict';

    const usd = amount => ({ id: 'full-payment', label: 'Full payment', amount });
    const stages = (...amounts) => amounts.map((amount, index) => ({
        id: `stage-${index + 1}`,
        label: ['Initial payment', 'Second milestone', 'Final milestone'][index] || `Milestone ${index + 1}`,
        amount
    }));
    const service = (id, name, category, amount, description, installments) => ({
        id,
        name,
        category,
        amount,
        currency: 'USD',
        description,
        active: true,
        installments: installments || [usd(amount)]
    });

    const DEFAULT_PAYMENT_SETTINGS = {
        instructions: {
            methods: [
                { id: 'orange-money', name: 'Orange Money', details: '+231 770562292' },
                { id: 'lonestar-money', name: 'Lonestar Money', details: '+231 886590302' },
                { id: 'uba-liberia', name: 'UBA Liberia', details: 'Account name: Darlington Tamba\nAccount number: 53080500327155' }
            ],
            notice: 'GISC professional service fees are separate from government, university, medical, travel, and other third-party expenses unless the signed service agreement says otherwise.'
        },
        services: [
            service('scholarship-eligibility', 'Scholarship Eligibility & Opportunity Assessment', 'Scholarship Services', 25, 'Academic eligibility review, suitable scholarship opportunities, destination guidance, and a personalized application checklist.'),
            service('scholarship-application-support', 'Scholarship Application Support', 'Scholarship Services', 150, 'Scholarship selection, application preparation, document review, submission assistance, and follow-up guidance.'),
            service('comprehensive-scholarship-processing', 'Comprehensive Scholarship Processing', 'Scholarship Services', 300, 'Coordinated scholarship applications across agreed eligible universities and funding opportunities.'),
            service('scholarship-to-visa-support', 'Scholarship-to-Visa Support', 'Scholarship Services', 500, 'Scholarship and admission coordination through student visa preparation and pre-departure guidance.', stages(250, 150, 100)),
            service('profile-review', 'Profile Review & Eligibility Assessment', 'Study Abroad Services', 25, 'Academic profile review, destination and programme recommendations, and a professional assessment report.'),
            service('basic-study-support', 'Basic Study Support', 'Study Abroad Services', 50, 'Study destination, university, course selection, admission requirements, and application roadmap guidance.'),
            service('application-guidance', 'Application Guidance', 'Study Abroad Services', 150, 'University and programme selection, document review, application preparation, and admission follow-up guidance.'),
            service('basic-study-processing', 'Basic Study Processing', 'Study Abroad Services', 300, 'Structured academic assessment, university matching, application preparation, submission assistance, and progress updates.'),
            service('standard-study-processing', 'Standard Study Processing', 'Study Abroad Services', 500, 'Comprehensive admission management, supporting-document coordination, financial documentation guidance, and pre-visa preparation.', stages(250, 150, 100)),
            service('premium-study-visa-support', 'Premium Study & Visa Support', 'Study Abroad Services', 985, 'Individualized support from university admission through visa preparation and pre-departure planning.', stages(400, 300, 285)),
            service('work-pathway', 'Work Pathway Package', 'Work & Immigration Services', 1500, 'Professional profile and work-pathway assessment, job opportunity research, documentation guidance, and case support.', stages(750, 450, 300)),
            service('professional-work-application', 'Professional Work Application', 'Work & Immigration Services', 2500, 'Advanced employment research, application coordination, work-permit guidance, interview preparation, and tracking.', stages(1000, 750, 750)),
            service('premium-work-immigration', 'Premium Work & Immigration', 'Work & Immigration Services', 3500, 'Multi-employer research, advanced documentation, immigration pathway assessment, case management, and relocation guidance.', stages(1500, 1000, 1000)),
            service('executive-work-relocation', 'Executive Work & Relocation', 'Work & Immigration Services', 5000, 'Executive employment and immigration strategy, family guidance, relocation planning, and priority case management.', stages(2000, 1500, 1500)),
            service('visitor-visa-support', 'Visitor Visa Application Support', 'Visitor & Business Visa Services', 150, 'Travel profile assessment, destination-specific requirements, document checklist, form guidance, and application follow-up.'),
            service('premium-visitor-visa-support', 'Premium Visitor Visa Support', 'Visitor & Business Visa Services', 250, 'Comprehensive visitor visa support including sponsor and financial documentation review and interview preparation.'),
            service('business-visitor-visa-support', 'Business Visitor Visa Support', 'Visitor & Business Visa Services', 300, 'Business travel eligibility, itinerary, invitation and company documents, application preparation, and follow-up.'),
            service('accommodation-assistance', 'Accommodation Search & Booking Assistance', 'Travel & Accommodation Services', 50, 'Accommodation search, option comparison, budget guidance, and booking assistance. Accommodation costs are separate.'),
            service('flight-booking-assistance', 'Flight Booking Assistance', 'Travel & Accommodation Services', 30, 'International flight search, route and schedule comparison, fare guidance, and booking assistance. Ticket costs are separate.'),
            service('travel-itinerary-preparation', 'Travel Itinerary Preparation', 'Travel & Accommodation Services', 25, 'Travel schedule planning with proposed arrival, departure, accommodation, and activity details.'),
            service('travel-insurance-assistance', 'Travel Insurance Arrangement Assistance', 'Travel & Accommodation Services', 20, 'Guidance to identify suitable travel insurance options. Insurance premiums are separate.')
        ]
    };

    function invalid(field, message) {
        throw new Error(`${field} ${message}`);
    }

    function text(value, field, maxLength) {
        if (typeof value !== 'string') invalid(field, 'must be text');
        const result = value.trim();
        if (result.length > maxLength) invalid(field, `must be ${maxLength} characters or fewer`);
        return result;
    }

    function requiredText(value, field, maxLength) {
        const result = text(value, field, maxLength);
        if (!result) invalid(field, 'is required');
        return result;
    }

    function id(value, field) {
        const result = text(value, field, 80);
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(result)) invalid(field, 'must use lowercase letters, numbers, and hyphens');
        return result;
    }

    function amount(value, field) {
        if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 || value > 1000000) {
            invalid(field, 'must be a positive amount no greater than 1,000,000');
        }
        if (Math.abs(Math.round(value * 100) - value * 100) > 1e-7) invalid(field, 'must have no more than two decimal places');
        return value;
    }

    function normalizePaymentSettings(input) {
        if (!input || typeof input !== 'object' || Array.isArray(input)) invalid('Payment settings', 'must be an object');
        const instructions = input.instructions;
        if (!instructions || typeof instructions !== 'object' || Array.isArray(instructions)) invalid('Payment instructions', 'must be an object');
        if (!Array.isArray(instructions.methods) || instructions.methods.length < 1 || instructions.methods.length > 15) {
            invalid('Payment methods', 'must contain between 1 and 15 methods');
        }
        const methodIds = new Set();
        const methods = instructions.methods.map((method, index) => {
            if (!method || typeof method !== 'object' || Array.isArray(method)) invalid(`Payment methods[${index}]`, 'must be an object');
            const methodId = id(method.id, `Payment methods[${index}].id`);
            if (methodIds.has(methodId)) invalid(`Payment methods[${index}].id`, 'must be unique');
            methodIds.add(methodId);
            return {
                id: methodId,
                name: requiredText(method.name, `Payment methods[${index}].name`, 100),
                details: requiredText(method.details, `Payment methods[${index}].details`, 1000)
            };
        });
        const notice = text(instructions.notice, 'Payment instructions.notice', 2000);
        if (!Array.isArray(input.services) || input.services.length < 1 || input.services.length > 100) {
            invalid('Payment services', 'must contain between 1 and 100 services');
        }

        const serviceIds = new Set();
        const services = input.services.map((entry, serviceIndex) => {
            const field = `Payment services[${serviceIndex}]`;
            if (!entry || typeof entry !== 'object' || Array.isArray(entry)) invalid(field, 'must be an object');
            const serviceId = id(entry.id, `${field}.id`);
            if (serviceIds.has(serviceId)) invalid(`${field}.id`, 'must be unique');
            serviceIds.add(serviceId);
            if (typeof entry.active !== 'boolean') invalid(`${field}.active`, 'must be true or false');
            if (entry.currency !== 'USD') invalid(`${field}.currency`, 'must be USD');
            if (!Array.isArray(entry.installments) || entry.installments.length < 1 || entry.installments.length > 12) {
                invalid(`${field}.installments`, 'must contain between 1 and 12 stages');
            }
            const installmentIds = new Set();
            const installments = entry.installments.map((stage, stageIndex) => {
                const stageField = `${field}.installments[${stageIndex}]`;
                if (!stage || typeof stage !== 'object' || Array.isArray(stage)) invalid(stageField, 'must be an object');
                const stageId = id(stage.id, `${stageField}.id`);
                if (installmentIds.has(stageId)) invalid(`${stageField}.id`, 'must be unique');
                installmentIds.add(stageId);
                return {
                    id: stageId,
                    label: requiredText(stage.label, `${stageField}.label`, 120),
                    amount: amount(stage.amount, `${stageField}.amount`)
                };
            });
            const total = amount(entry.amount, `${field}.amount`);
            const installmentTotal = installments.reduce((sum, stage) => sum + stage.amount, 0);
            if (Math.round(installmentTotal * 100) !== Math.round(total * 100)) {
                invalid(`${field}.installments`, 'must add up to the service amount');
            }
            return {
                id: serviceId,
                name: requiredText(entry.name, `${field}.name`, 180),
                category: requiredText(entry.category, `${field}.category`, 120),
                description: text(entry.description, `${field}.description`, 1000),
                amount: total,
                currency: 'USD',
                active: entry.active,
                installments
            };
        });

        return {
            instructions: { methods, notice },
            services
        };
    }

    return { DEFAULT_PAYMENT_SETTINGS, normalizePaymentSettings };
});
