# Global Immigration SC Website

## Homepage content and admin workflows

- Sign in to `/admin/login.html` and open **Homepage content** to edit the public homepage. Choose a section, update its fields and list items, then press **Save changes** to publish them through the API; no code editing is required.
- Free and paid appointment calendar URLs are in `booking.freeUrl` and `booking.paidUrl`.
- Hero imagery (up to three automatically rotating background images), news items, statistics, services, destinations, partners, testimonials, founder message, team, newsletter copy, fraud-report copy, and the contact section (head office title, address, phone numbers, email addresses with labels, office hours, and the office/WhatsApp buttons) are editable from that same content editor.
- Image URL fields—including university logos—include an upload control for JPG, PNG, and WebP files (up to 5 MB); after upload, save the homepage to publish the image. The Edvoy and GEDU partner logos are included in the public assets.
- The About section ("Guidance for the journey ahead") supports either an image or a video. Its **Video** field has an upload control for MP4/WebM files (up to 60 MB): when set, the video plays automatically (muted, looping) instead of the image, and the image is only used as its poster when one is set. Image and video fields include **Remove** buttons; with no image and no video the section shows text only. The bundled `assets/GISC_Rotating_Globe.mp4` is the default and is seeded for previously saved content once.
- Team and client-story entries open for editing automatically. Partner and university rows are labeled **Click to edit**, and newly added rows open with their editable fields.
- Existing saved homepage content is upgraded once to carry its current hero image into the slideshow, add the Edvoy/GEDU partner entries, and seed the contact section; both remain editable afterward.
- Universities, programmes, scholarships, and opportunities are entered and maintained manually from their matching admin dashboard sections. Active or published listings are shown to applicants, and programme tuition entered by admins is used by the Cost Planner.
- The public homepage opens with a red, animated world-map loading screen using the GISC logo; it fades away after page load and has a timeout fallback.
- **Newsletter subscribers** lists signups and allows an admin to reactivate or unsubscribe an address.
- **Fraud reports** is the confidential review queue; admins can update a report's review status.
- Applicants receive an application ID when registering. The public status checker requires that ID and the registered email address; it only returns status and timeline information.
- **Payment settings** in the admin dashboard controls payment methods, service package descriptions, prices, and installment milestones. The applicant dashboard reads these settings live; payment amounts and installment order are revalidated by the API.
- Applicants select a package, its next available payment milestone, and a payment method before uploading proof. An admin confirmation records one official GISC receipt number per verified payment; applicants can print or save verified receipts from Payment Management.
- Payments confirmed before digital receipts existed are issued their official GISC receipt automatically, and leftover pending payment records from the old confirmation flow are cleaned up so the admin payments list only offers approval for receipts that are actually awaiting verification.
- **Applications** lets an admin move any application through the shared stages—Draft, Submitted, Pending review, Under review, Admission, Visa processing, Visa approved, or Rejected—with an optional note. Each change updates the applicant record, writes a timeline entry, and notifies the applicant (and their agent when there is one). The **Review** dialog shows applicant details, documents, and payments, lets the admin approve or reject each uploaded document, and can delete the application.
- Applicants see the review outcome on their dashboard: document statuses update, notifications explain each decision, and status labels follow the stage wording. Document uploads made by an agent land in the same application the applicant sees.
- Users created by an agent are linked to that agent (`agentId`, `agentName`, `accountSource: 'agent'`) and the **Users** list shows **Agent: …** for them and **Self-registered** for people who signed up themselves. Agent-created applications carry the applicant's `uid`, and older applications stored under `userId` are linked automatically when the user opens the portal, so their uploads and payments never split into duplicate applications.
- Deleting a **User** also removes their applications and linked applicant record.

The public homepage uses the Railway API configured in `js/homepage-content.js`. The API reads/writes homepage content and stores newsletter subscriptions and fraud reports in MongoDB. Its collections and indexes are initialized when the backend connects.

## Validation

Run the focused homepage, image, migration, and payment-settings tests with:

```sh
node --test tests/site-content-validation.test.js tests/homepage-image-validation.test.js tests/homepage-video-validation.test.js tests/site-content-migrations.test.js tests/payment-settings.test.js tests/payment-receipts.test.js tests/application-workflow.test.js
```