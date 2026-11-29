# Business Launch intake review

Checkout `6189b50cf0b1b291ca256d96c0fc61755096b63b`

Both offer calls to action in `business-launch.html`, “Let’s talk about your business” and “Start the conversation”, point to `/contact?type=Business%20Launch`. The decoded value matches the “Business Launch” radio label and value in `contact.html`. The shared script selects the radio by exact match in `assets/engine-20261030.js` at lines 27–28. The offer name is consistent across the two pages.

Two messaging discrepancies are visible in the checkout.

- The quote section’s button says “Start the conversation”, and the destination says “Tell us what you’re making” and “Send your idea”. The selected Business Launch radio carries the offer name, while the intake heading and button leave the quote-request purpose implicit.
- The generic `/contact` links open the same form with “Business Launch” already selected because that option is checked in the HTML. General inquiries therefore start with the Business Launch category unless the visitor changes it.

The “Quote-request form” link in the offer’s essentials section points to the on-page `#launch-enquiry` description. The two offer calls to action are the links into intake.

Verified by parsing local HTML, decoding the link parameters, and inspecting the form-selection code. This was a static source check. No forms were submitted.
