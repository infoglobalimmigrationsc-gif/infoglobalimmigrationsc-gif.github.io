# Global Immigration SC Website

## Homepage content and admin workflows

- Sign in to `/admin/login.html` and open **Homepage content** to edit the public homepage. The editor stores structured JSON; edit the content fields and press **Save homepage** to publish them through the API.
- Free and paid appointment calendar URLs are in `booking.freeUrl` and `booking.paidUrl`.
- News items, statistics, services, destinations, partners, testimonials, founder message, team, newsletter copy, and fraud-report copy are editable from that same content editor.
- **Newsletter subscribers** lists signups and allows an admin to reactivate or unsubscribe an address.
- **Fraud reports** is the confidential review queue; admins can update a report's review status.
- Applicants receive an application ID when registering. The public status checker requires that ID and the registered email address; it only returns status and timeline information.

The public homepage uses the Railway API configured in `js/homepage-content.js`. The API reads/writes homepage content and stores newsletter subscriptions and fraud reports in MongoDB. Its collections and indexes are initialized when the backend connects.

## Validation

Run the focused homepage content schema tests with:

```sh
node --test tests/site-content-validation.test.js
```