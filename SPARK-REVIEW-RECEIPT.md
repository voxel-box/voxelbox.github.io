# Spark review receipt

Sales Offers & Conversion · VoxelBox public website · `6189b50cf0b1b291ca256d96c0fc61755096b63b`

**Email handoff is present in both failure modes.** The contact hero includes a regular `mailto:admin@voxelbox.org` link outside the form and outside `<noscript>`. Visitors have that link with JavaScript disabled and when only the inquiry script fails to load. The form also contains a `<noscript>` email prompt. That additional prompt appears with scripting disabled, so it does not cover a failed script load when scripting remains enabled. (contact.html:7)

**The form can put field values in the URL before the handler attaches.** The page loads the inquiry module at contact.html:2. At contact.html:7, `<form id="inquiry-form">` has neither a method nor an action, and “Send your idea” is an enabled submit button with no override. Once the required fields are valid, the browser's native default is a GET to the current page with named controls serialized into the query, including the name, email, and message. That can occur if scripting is disabled, if the module fails, or if the visitor submits while the module is still pending. The module calls `preventDefault()` only within the submit listener it installs at assets/engine-20261030.js:29–30. The local-preview hostname check is inside that same listener at lines 33–35.

**Owner review next step.** Make submit unavailable in the initial HTML and enable it only after the handler is attached. Keep the ordinary email link available during loading and failure. Check both button activation and keyboard submission.

**Verification limit and browser acceptance check.** This is a static source finding. The available Firefox command is a launcher without its installed browser, and no other runnable browser was found. In an isolated local preview, use synthetic name, email, and message values and intercept every request. Test with JavaScript disabled, with the inquiry module blocked, and with that module delayed while the form is visible. On the current revision, check that the email link is visible and keyboard reachable and that a valid submit attempts a local GET containing the fixture values. After the proposed change, require zero form requests and no field values in the URL in all three states. Also verify that the email link stays reachable and that the loaded handler can submit once to a local mock. Inspect the mailto target without sending email.

All checks used local source. No browser submissions or external requests were made.
