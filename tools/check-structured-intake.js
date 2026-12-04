// Run with Playwright CLI's run-code command against the local preview.
async (page) => {
  const origin = 'http://127.0.0.1:4173';
  const mockEndpoint = `${origin}/api/preview-lead`;
  const requests = [];
  page.setDefaultTimeout(10000);

  function expectEqual(actual, expected, check) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`${check}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  }

  await page.route('**/*', (route) => {
    const request = route.request();
    if (new URL(request.url()).origin !== origin) return route.abort();
    if (request.method() === 'GET') return route.continue();
    if (request.method() !== 'POST' || request.url() !== mockEndpoint) return route.abort();

    const byteLength = request.postDataBuffer().length;
    requests.push({ payload: request.postDataJSON(), byteLength });
    if (byteLength > 10_000) {
      return route.fulfill({ status: 413, json: { error: 'too large' } });
    }
    return route.fulfill({ status: 200, json: { ok: true, preview: true } });
  });

  async function checkEnquiry({ topic, budget, timeline, brief, expectedBytes, excessCharacters }) {
    const form = page.locator('#inquiry-form');
    const selectedTopic = form.getByRole('radio', { name: topic, exact: true });
    const timing = form.getByRole('combobox', { name: /Timing/ });
    const message = form.getByRole('textbox', { name: /What would you like to make happen/ });

    expectEqual(await selectedTopic.isChecked(), true, `${topic} prefill`);
    await form.getByRole('textbox', { name: /Your name/ }).fill('  Mock Fixture  ');
    await form.getByRole('textbox', { name: /Email address/ }).fill('mock@example.invalid');
    await message.fill(brief);
    await form.getByRole('combobox', { name: /Budget range/ }).selectOption({ value: budget });
    await timing.selectOption({ value: timeline });

    const requestCount = requests.length;
    const submit = form.getByRole('button', { name: /Send your idea/ });
    if (excessCharacters) {
      await submit.click();
      await form.getByRole('status').filter({
        hasText: `Shorten your message by ${excessCharacters} character`
      }).waitFor();
      expectEqual(requests.length, requestCount, 'overlong message sends no request');
      expectEqual(await message.inputValue(), brief, 'overlong message stays in the form');
      expectEqual(await message.evaluate((element) => element === document.activeElement),
        true, 'focus returns to the message');
      expectEqual(await selectedTopic.isChecked(), true, 'selected topic stays in the form');
      expectEqual(await form.getByRole('combobox', { name: /Budget range/ }).inputValue(),
        budget, 'selected budget stays in the form');
      expectEqual(await timing.inputValue(), timeline, 'selected timing stays in the form');
      expectEqual(await submit.isEnabled(), true, 'submit stays enabled');
      return;
    }

    const [response] = await Promise.all([
      page.waitForResponse((item) =>
        item.url() === mockEndpoint && item.request().method() === 'POST'),
      submit.click()
    ]);
    expectEqual(response.status(), 200, `${topic} intake response`);
    await form.getByRole('status').filter({ hasText: 'Your idea is on its way' }).waitFor();

    expectEqual(requests.length, requestCount + 1, `${topic} request count`);
    const { payload, byteLength } = requests.at(-1);
    const readableMessage = [
      `Project: ${topic}`,
      `Budget: ${budget || 'To discuss'}`,
      `Timing: ${timeline || 'To discuss'}`,
      '',
      brief
    ].join('\n');
    const expectedPayload = {
      name: 'Mock Fixture',
      email: 'mock@example.invalid',
      message: readableMessage,
      company: ''
    };
    if (expectedBytes === undefined) {
      Object.assign(expectedPayload, { ptype: topic, budget, timeline });
    } else {
      expectEqual(byteLength, expectedBytes, `${topic} request size at the intake limit`);
    }
    expectEqual(payload, expectedPayload, `${topic} request payload`);
    expectEqual(await message.inputValue(), '', `${topic} form reset`);
  }

  await page.goto(`${origin}/business-launch`);
  await page.locator('main a[href="/contact?type=Business%20Launch"]').first().click();
  await page.waitForURL(`${origin}/contact?type=Business%20Launch`);
  await checkEnquiry({
    topic: 'Business Launch',
    budget: '$1,000–$3,000',
    timeline: 'As soon as practical',
    brief: 'Local mock for a quote-request site.'
  });

  const automationUrl = `${origin}/contact?type=AI%20%2F%20automation`;
  await page.goto(automationUrl);
  await checkEnquiry({
    topic: 'AI / automation',
    budget: '$3,000–$10,000',
    timeline: 'In the next 1–3 months',
    brief: 'Local mock for a form-to-tracker workflow.'
  });
  await page.goto(automationUrl);
  await checkEnquiry({
    topic: 'AI / automation',
    budget: '',
    timeline: '',
    brief: 'Local mock leaving optional fields blank.'
  });

  await page.goto(`${origin}/contact?type=Business%20Launch`);
  await checkEnquiry({
    topic: 'Business Launch',
    budget: '$1,000–$3,000',
    timeline: 'As soon as practical',
    brief: '界'.repeat(3279),
    expectedBytes: 10_000
  });

  const lengthCase = {
    topic: 'Business Launch',
    budget: '$1,000–$3,000',
    timeline: 'As soon as practical'
  };
  const selectionSummary = `Project: ${lengthCase.topic}\nBudget: ${lengthCase.budget}\nTiming: ${lengthCase.timeline}\n\n`;
  const briefAtLimit = 'x'.repeat(4_000 - Array.from(selectionSummary).length - 1) + '😀';
  await page.goto(`${origin}/contact?type=Business%20Launch`);
  await checkEnquiry({ ...lengthCase, brief: briefAtLimit + 'Z', excessCharacters: 1 });
  await checkEnquiry({ ...lengthCase, brief: briefAtLimit });

  return 'Passed structured fields, the request-byte cap, and the Unicode message limit.';
}
