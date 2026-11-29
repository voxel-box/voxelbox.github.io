# Contact and Business Launch verification

The bound checkout's HEAD, local main, and cached origin/main all resolve to `6189b50cf0b1b291ca256d96c0fc61755096b63b`. Verification used local source and a Python standard-library HTML parser. No browser session, form submission, or network request was used.

- **Contact controls and labels pass source inspection.** The enquiry uses four native project radios grouped under a fieldset and legend, with text in their wrapping labels. Name, email, message, budget, and timing have explicit labels pointing to unique IDs. The submit button is native. CSS provides focus outlines, including an outline on the visible radio label text. The hidden honeypot is excluded from the tab order.
- **Local intent targets pass.** The contact enquiry link resolves to `#inquiry-form`. Business Launch uses links and has no separate form. Its `#launch-enquiry` link resolves to an existing element. Both typed enquiry links point to `/contact?type=Business%20Launch`. That route maps to the local contact page in the preview, and the contact module matches the decoded query value to the native Business Launch radio.
- **Timing markup fails.** The native Timing select contains three option elements. “As soon as practical” appears outside an option because its opening tag is missing. Visitors cannot select it with the keyboard or pointer.
- **Submission scope.** The enquiry has no explicit HTML action. The local JavaScript intercepts submit and returns before sending on ordinary preview hosts. The production receiver and browser or screen-reader behavior were outside this source check.

Tracked files were unchanged.
