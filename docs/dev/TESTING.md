# Testing Guide

## Running Tests

### Unit Tests

```bash
bun run test          # Run all unit tests once
bun run test:ui       # Open Vitest UI
bun run test:coverage # Generate coverage report
make server-test      # Go tests of server/, with the race detector
```

### E2E Tests

```bash
make test-e2e                            # Firefox only, to save time
make test-e2e BROWSER=chromium           # Or webkit, "chromium webkit", all
bun x playwright test                    # Run all browsers
bun x playwright test --project=chromium # Chromium only
bun x playwright test --project=firefox  # Firefox only
bun x playwright test --project=webkit   # Safari/WebKit only
bun x playwright test --headed           # Show browser UI
bun x playwright show-report             # View HTML report
```

The account features have a second configuration. It builds the app with them, starts a Go server with
an empty database for each browser, and reads the mails from a Mailpit container that lives as long as
the run (needs Docker; it is not the one of `make mailpit`). Both configurations can run at the same
time.

```bash
make test-e2e-accounts                                    # e2e-accounts/ in Firefox
make test-e2e-accounts BROWSER=all                        # In all browsers, and e2e/ in Chromium
bun run test:e2e:accounts --project=chromium              # Only e2e-accounts/ in Chromium
bun x playwright show-report playwright-report-accounts   # View HTML report
```

Tests in `e2e-accounts/` import `test` from `helpers/test.ts`: it fails a test if an answer of the
server does not match `server/openapi.yaml`, or if the Content-Security-Policy blocks something.

## Performance Testing

### Bundle Size Analysis

Check production bundle size:

```bash
bun run build
```

Look for output like:

```
dist/assets/index-[hash].js   XXX.XX kB │ gzip: XXX.XX kB
dist/assets/index-[hash].css   XX.XX kB │ gzip:   X.XX kB
```

**Target metrics:**

- Total gzipped JS+CSS: <200 kB
- Initial load time: <3s on 3G

### Load Time Testing

Using a local server:

```bash
cd dist && python3 -m http.server 8000
```

Then measure with curl:

```bash
curl -o /dev/null -s -w "Time: %{time_total}s\n" http://localhost:8000/
```

Or use browser DevTools:

1. Open DevTools → Network tab
2. Disable cache
3. Throttle to "Fast 3G"
4. Reload page
5. Check "Load" time in bottom status bar

### Lighthouse Audit

```bash
bun run build
bun x serve dist -l 8000
bun x lighthouse http://localhost:8000 --view
```

**Target scores:**

- Performance: >90
- Accessibility: 100
- Best Practices: 100
- SEO: >90

## Browser Compatibility Testing

### Automated Cross-Browser Tests

Playwright tests run on:

- **Chromium** (Chrome, Edge, Opera, Brave)
- **Firefox**
- **WebKit** (Safari)

```bash
make test-e2e BROWSER=all
```

### Manual Browser Testing Checklist

Test these scenarios in each browser:

#### Core Functionality

- [ ] Load app and see default state
- [ ] Edit claim and details
- [ ] Select different stakes options
- [ ] Add/remove participants (min 2, max 8)
- [ ] Add/remove outcomes (min 2, max 8)
- [ ] Adjust probability sliders
- [ ] Enter probability values manually
- [ ] Use "Normalize" button when totals ≠ 100%
- [ ] Resolve wager to an outcome
- [ ] View payout calculations
- [ ] View settlement instructions

#### Sharing & State

- [ ] Click "Share Wager" → URL updates
- [ ] Copy URL and paste in new tab → state restored
- [ ] Modify shared wager → new URL generated
- [ ] Click "Reset Form" → confirmation dialog → resets to defaults

#### PWA Features

- [ ] Install as PWA (browser install prompt)
- [ ] Launch installed app
- [ ] Use app offline (after first load)
- [ ] Update app when new version available

#### Accessibility

- [ ] Navigate entire form with keyboard only (Tab, Enter, Arrow keys)
- [ ] Use screen reader (verify labels are announced)
- [ ] Test with 200% zoom (text remains readable)
- [ ] Check color contrast in light/dark mode

#### Responsive Design

- [ ] Test on mobile viewport (320px width)
- [ ] Test on tablet viewport (768px width)
- [ ] Test on desktop viewport (1920px width)
- [ ] Rotate device (portrait ↔ landscape)

#### Accounts (on a real phone, with a real mail)

- [ ] Ask for a code, read it in the mail app, come back and enter it
- [ ] Open the link of the mail, also if the mail app has a browser of its own
- [ ] Open the installed app without a connection: what was opened before can be read
- [ ] Write a prediction without a connection, close the app, save it later
- [ ] Send the link of an invitation with a messenger, open it there, log in, and take part
- [ ] With two phones: propose a result on one, agree on the other
- [ ] With two phones: send the link of a group, join, share a prediction, read it on the other, stop sharing

#### Edge Cases

- [ ] Enter very large bet amounts (999999999)
- [ ] Enter very small probabilities (0.01%)
- [ ] Create wager with max participants (8)
- [ ] Create wager with max outcomes (8)
- [ ] Use special characters in claim/details/names
- [ ] Test with slow network (throttle to 3G)

### Browser-Specific Issues to Watch For

**Safari/WebKit:**

- Date/time formatting
- Service worker registration
- Clipboard API permissions
- CSS backdrop-filter support

**Firefox:**

- Input number spinner behavior
- Focus ring styling
- Service worker update prompts

**Mobile Browsers (Chrome/Safari):**

- Touch target sizes (min 44x44px)
- Scroll behavior
- Virtual keyboard overlap
- Pull-to-refresh conflicts

## Accessibility Testing

### Automated Scans

Playwright accessibility tests use axe-core:

```bash
bun x playwright test e2e/accessibility.spec.ts
```

### Manual Keyboard Navigation

All interactive elements should be reachable via:

- **Tab**: Move forward
- **Shift+Tab**: Move backward
- **Enter/Space**: Activate buttons
- **Arrow keys**: Navigate within components (dropdowns, listboxes)

### Screen Reader Testing

**macOS (VoiceOver):**

```bash
Cmd+F5  # Toggle VoiceOver
```

**Windows (NVDA - free):**
Download from https://www.nvaccess.org/

**Linux (Orca):**

```bash
sudo apt install orca
orca --replace
```

Verify:

- All form inputs have labels
- Buttons describe their action
- Error messages are announced
- Dynamic content changes are announced

### Color Contrast

Check text meets WCAG AA standards (4.5:1 ratio):

```bash
# Use browser DevTools → Inspect → Accessibility pane
# Or online tool: https://webaim.org/resources/contrastchecker/
```

## Continuous Integration

E2E tests run automatically:

- On pull requests and pushes to `main`: only in Chromium, to be fast (`e2e.yml`). A new push cancels the run of
  the one before it.
- Each night on `main`: in Firefox and WebKit (`e2e-nightly.yml`), unless this commit has already passed.

To run Firefox and WebKit at once, for example for a risky change of the UI:
`gh workflow run e2e-nightly.yml --ref <branch>`.

See [.github/workflows/](../../.github/workflows/) for CI configuration.
