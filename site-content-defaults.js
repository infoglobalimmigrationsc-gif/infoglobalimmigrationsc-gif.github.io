(function (root, factory) {
    const defaults = factory();
    if (typeof module === 'object' && module.exports) module.exports = defaults;
    if (root) root.GISC_SITE_DEFAULTS = defaults;
})(typeof window !== 'undefined' ? window : null, function () {
    return {
        booking: {
            freeUrl: 'https://calendar.app.google/DdmCJ9WqjYfWvyqU6',
            paidUrl: 'https://calendar.app.google/CpKBAwUDt27GMfkF7'
        },
        hero: {
            eyebrow: 'Immigration, study abroad & travel guidance',
            title: 'Your next chapter starts with a clear plan.',
            description: 'Practical guidance for students, professionals, and travelers planning their next step abroad.',
            imageUrl: 'IMAGES.webp',
            images: [{ imageUrl: 'IMAGES.webp' }],
            applicationLabel: 'Start an application',
            freeAppointmentLabel: 'Book a free consultation',
            paidAppointmentLabel: 'Book a paid appointment'
        },
        stats: [
            { value: '500+', label: 'Clients guided' },
            { value: '98%', label: 'Reported success rate' },
            { value: '80+', label: 'Countries served' },
            { value: '10+', label: 'Years of experience' }
        ],
        about: {
            title: 'Guidance for the journey ahead',
            paragraphs: [
                'Global Immigration SC supports students, professionals, and travelers as they plan international study, work, and travel journeys.',
                'From exploring options and preparing documents to planning departure, our team helps clients understand the steps ahead and make informed decisions.',
                'We value clear communication, responsible guidance, and support tailored to each client’s goals.'
            ],
            imageUrl: 'IMAGES.webp',
            videoUrl: 'assets/GISC_Rotating_Globe.mp4',
            imageAlt: 'Students and professionals preparing for international opportunities'
        },
        news: [
            { date: 'Current', category: 'Destinations', title: 'Ask our team about study and travel guidance for Japan and South Korea.', url: '' },
            { date: 'Current', category: 'Scholarships', title: 'Contact us to discuss scholarship searches for upcoming academic intakes.', url: '' },
            { date: 'Current', category: 'Appointments', title: 'Visa interview preparation consultations are available by appointment.', url: '' }
        ],
        services: [
            { title: 'Business travel planning', description: 'Planning, document preparation, and application guidance for business travel.', icon: 'fa-briefcase' },
            { title: 'Study abroad guidance', description: 'Support with course and university research, applications, and scholarship searches.', icon: 'fa-graduation-cap' },
            { title: 'Visa application support', description: 'Document checklist guidance and practice for visa interviews.', icon: 'fa-passport' },
            { title: 'Work and immigration guidance', description: 'Explore work-permit and residence pathways that may fit your profile.', icon: 'fa-building' },
            { title: 'Student financing guidance', description: 'Information about possible education-financing and sponsorship routes.', icon: 'fa-hand-holding-usd' },
            { title: 'Travel and accommodation', description: 'Help arranging flights, lodging, and arrival plans for your journey.', icon: 'fa-hotel' },
            { title: 'Relocation and translation', description: 'Relocation checklists and connections to document-translation providers.', icon: 'fa-people-carry' },
            { title: 'Travel insurance planning', description: 'Guidance on travel-insurance considerations and medical-clearance planning.', icon: 'fa-heartbeat' },
            { title: 'Exchange programmes', description: 'Explore educational and cultural-exchange opportunities with our team.', icon: 'fa-exchange-alt' },
            { title: 'Pre-departure support', description: 'Practical preparation and arrival coordination for your move abroad.', icon: 'fa-plane-departure' }
        ],
        destinations: {
            title: 'Explore destinations',
            description: 'Browse the countries and visa categories our team can help you explore. Availability and requirements depend on current government and embassy policies.',
            disclaimer: 'Visa categories and services vary by destination and individual circumstances. Always confirm current requirements with the relevant government or embassy.',
            countries: []
        },
        partners: {
            title: 'Education partners and institutions',
            description: 'We work with education providers and institutions to help clients explore study options. Confirm current programmes and admission requirements directly with each institution.',
            items: [
                { name: 'Edvoy', category: 'Education partner', description: 'Explore study opportunities across a network of 750+ universities.', url: 'https://www.edvoy.com/', imageUrl: 'assets/edvoy-logo.png' },
                { name: 'GEDU Global Education', category: 'Strategic partner', description: 'International education network', url: 'https://gedu.global/', imageUrl: 'assets/gedu-logo.png' },
                { name: 'Queen Elizabeth’s Global Schools', category: 'Partner school', description: 'International school network', url: 'https://www.queenelizabethsschool.com/', imageUrl: '' },
                { name: 'EMA Paris', category: 'Partner school', description: 'École de Management Appliqué', url: 'https://www.ema-paris.com/', imageUrl: '' },
                { name: 'Geneva Business School — Dubai', category: 'Partner school', description: 'Business education', url: 'https://www.gbsge.com/dubai', imageUrl: '' },
                { name: 'Schiller International University', category: 'Partner school', description: 'International university', url: 'https://www.schiller.edu/', imageUrl: '' },
                { name: 'English Path', category: 'Partner school', description: 'Language education', url: 'https://www.englishpath.com/', imageUrl: '' },
                { name: 'Geneva Business School — Malta', category: 'Partner school', description: 'Business education', url: 'https://www.gbsge.com/malta', imageUrl: '' },
                { name: 'MLA College', category: 'Partner school', description: 'Maritime and logistics', url: 'https://www.mlacollege.ac.uk/', imageUrl: '' },
                { name: 'Australian Performing Arts Conservatory', category: 'Partner school', description: 'Performing arts education', url: 'https://www.apac.edu.au/', imageUrl: '' },
                { name: 'Global University Systems', category: 'Partner school', description: 'International education network', url: 'https://www.globaluniversitysystems.com/', imageUrl: '' },
                { name: 'MetaGedu', category: 'Partner school', description: 'Apprenticeships and training', url: 'https://www.metagedu.com/', imageUrl: '' },
                { name: 'Lokmani', category: 'Partner school', description: 'Educational institution in Nepal', url: 'https://www.lokmani.edu.np/', imageUrl: '' },
                { name: 'Global Banking Training', category: 'Partner school', description: 'Financial education', url: 'https://www.globalbankingtraining.com/', imageUrl: '' }
            ],
            partnerships: [
                { name: 'Cyprus West University', location: 'Famagusta, North Cyprus', description: 'Explore English-medium programmes in medicine, law, business, engineering, computer science, and architecture. Ask the university about current tuition, scholarships, and admissions.', offer: 'Ask us about current application-fee arrangements.', url: 'https://www.cwu.edu.tr/' },
                { name: 'Rauf Denktas University', location: 'Nicosia, North Cyprus', description: 'Explore programmes in medicine, dentistry, pharmacy, nursing, business, and computer science. Confirm current programme, accreditation, and scholarship details with the university.', offer: 'Ask us about current airport-pickup and accommodation support.', url: 'https://rdu.edu.tr/' }
            ],
            universities: [
                { name: 'Thompson Rivers University', country: 'Canada' },
                { name: 'University of Toronto', country: 'Canada' },
                { name: 'University of British Columbia', country: 'Canada' },
                { name: 'McGill University', country: 'Canada' },
                { name: 'University of Alberta', country: 'Canada' },
                { name: 'University of Windsor', country: 'Canada' },
                { name: 'Wingate University', country: 'United States' },
                { name: 'Harvard University', country: 'United States' },
                { name: 'Stanford University', country: 'United States' },
                { name: 'Massachusetts Institute of Technology', country: 'United States' },
                { name: 'University of Oxford', country: 'United Kingdom' },
                { name: 'University of Cambridge', country: 'United Kingdom' },
                { name: 'Imperial College London', country: 'United Kingdom' },
                { name: 'London School of Economics', country: 'United Kingdom' },
                { name: 'University College London', country: 'United Kingdom' },
                { name: 'University of Melbourne', country: 'Australia' },
                { name: 'Australian National University', country: 'Australia' },
                { name: 'University of Sydney', country: 'Australia' },
                { name: 'University of Queensland', country: 'Australia' },
                { name: 'Monash University', country: 'Australia' }
            ]
        },
        process: {
            title: 'A clear process, one step at a time',
            description: 'We help you understand each stage and prepare for the next.',
            steps: [
                { title: 'Consultation and planning', description: 'Discuss your goals, review possible routes, and agree on practical next steps.' },
                { title: 'Application and preparation', description: 'Organize your documents and prepare for relevant university or embassy requirements.' },
                { title: 'Decision and travel preparation', description: 'Review your next steps and plan travel or relocation after an official decision.' }
            ]
        },
        stories: [
            { quote: 'Global Immigration SC made my study abroad dream come true. Their guidance through the university application and visa process was invaluable. I am now studying at the University of Toronto with a scholarship thanks to their expertise.', name: 'Fatima Adebayo', detail: 'Student at the University of Toronto, Canada', imageUrl: 'https://i.ibb.co/SXXJzhnT/Gemini-Generated-Image-l3odzyl3odzyl3od-1.png' },
            { quote: 'The team provided helpful support with my work visa application. Their attention to detail and knowledge of the process made everything feel more manageable.', name: 'Sarah Okoro', detail: 'Software engineer in Sydney, Australia', imageUrl: 'https://i.ibb.co/GvkTSGNw/Gemini-Generated-Image-3zry3q3zry3q3zry.png' },
            { quote: 'As a Liberian student, I was worried about the visa process. Global Immigration SC guided me through each step as I prepared for my studies in the UK.', name: 'Richard Kollie', detail: 'Graduate student in the United Kingdom', imageUrl: 'https://i.ibb.co/WWLWR3HC/Gemini-Generated-Image-usumlgusumlgusum.png' }
        ],
        founder: {
            name: 'Darlington F Tamba',
            role: 'Founder & CEO',
            imageUrl: 'Founder.jpg',
            paragraphs: [
                'At Global Immigration SC, we believe everyone deserves the opportunity to pursue their goals on a global stage. Our mission is to make international education and immigration guidance more accessible.',
                'Having navigated a complex immigration process myself, I understand the questions and uncertainty clients can face. Our team is committed to offering thoughtful, personalized support throughout the journey.',
                'Your success is our success. We are here to help you plan carefully and move forward with confidence.'
            ]
        },
        team: [
            { name: 'Stephen V. Shilue', role: 'Co-founder and Chief Operating Officer', description: 'Leads operations across international education and immigration guidance.', imageUrl: '' },
            { name: 'Cyrus J. Harmon', role: 'India International Applicants Counselor', description: 'Supports applicants with application review and travel-process guidance.', imageUrl: '' },
            { name: 'Amos Momo Ngumbu Jr.', role: 'USA Representative and Application Review Consultant', description: 'Supports clients with visa documentation and interview preparation.', imageUrl: '' },
            { name: 'H. Evans Dorbor Jr.', role: 'Hungary Representative and International Consultant', description: 'Guides applicants exploring study programmes and student life in Hungary.', imageUrl: '' },
            { name: 'Michael Ojo', role: 'International Agent', description: 'Supports applicants across African markets.', imageUrl: '' },
            { name: 'David Chukwu', role: 'International Agent', description: 'Supports student recruitment and scholarship enquiries.', imageUrl: '' },
            { name: 'Robert Smith', role: 'International Agent', description: 'Supports professionals exploring work and immigration pathways.', imageUrl: '' }
        ],
        newsletter: {
            title: 'Stay informed',
            description: 'Subscribe for immigration updates, study-abroad guidance, and practical travel information.',
            privacy: 'We respect your privacy. You can unsubscribe at any time.'
        },
        fraud: {
            title: 'Report suspected travel or immigration fraud',
            description: 'If you suspect a travel or visa scam, report it confidentially with the details and evidence you can safely provide.',
            disclaimer: 'Reports are reviewed confidentially. Please provide accurate information; do not submit material you are not authorized to share.'
        },
        contact: {
            title: 'Contact Us',
            description: 'Get in touch with our team for personalized immigration consultation',
            officeTitle: 'Our Head Office',
            address: 'Monrovia Liberia. P.O.BOX 1000',
            phones: ['+231886590302', '+231770562292', '+231772876644'],
            emails: [
                { email: 'infoglobalimmigrationsc@gmail.com', label: 'FAST REPLY' },
                { email: 'admission.team@globalimmigrationsclr.com', label: 'ADMISSION TEAM' },
                { email: 'partnership.gisc@globalimmigrationsclr.com', label: 'PARTNERSHIP' },
                { email: 'darlingtonftamba@globalimmigrationsclr.com', label: 'FOUNDER & CEO' },
                { email: 'ceo@globalimmigrationsclr.com', label: 'REPLY WITHIN 1-2 BUSINESS DAYS' }
            ],
            hoursTitle: 'Office Hours',
            hours: [
                { day: 'Monday', time: '9:00 AM - 5:00 PM' },
                { day: 'Tuesday', time: '9:00 AM - 5:00 PM' },
                { day: 'Wednesday', time: '9:00 AM - 3:00 PM' },
                { day: 'Thursday', time: '9:00 AM - 5:00 PM' },
                { day: 'Friday', time: '9:00 AM - 5:00 PM' },
                { day: 'Saturday', time: 'Emergency Only' }
            ],
            officeLabel: 'Visit Our Office',
            officeUrl: 'https://www.google.com/maps/place/Monrovia,+Liberia',
            whatsappLabel: 'Chat on WhatsApp',
            whatsappUrl: 'https://wa.me/231886590302'
        }
    };
});
