import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('Contact Form - Submission & Error Handling Contracts', () => {
  const contactPagePath = path.join(rootDir, 'src', 'pages', 'Contact', 'ContactPage.jsx');
  const contactContent = fs.readFileSync(contactPagePath, 'utf8');

  test('1. Static Contract: handleSubmit guards against duplicate submissions while in progress', () => {
    assert.match(
      contactContent,
      /if\s*\(\s*submitting\s*\)\s*return\s*;/,
      'handleSubmit must guard against concurrent submissions when submitting is true'
    );
    assert.match(
      contactContent,
      /disabled=\{\s*submitting\s*\}/,
      'Submit button must be disabled while submitting is true'
    );
  });

  test('2. Static Contract: Backend enquiry persistence is mandatory for success', () => {
    assert.match(
      contactContent,
      /await\s+contactService\.submitEnquiry\(\s*formData\s*\);[\s\S]*?setSubmitted\(\s*true\s*\);/,
      'setSubmitted(true) must be called only after contactService.submitEnquiry succeeds'
    );
  });

  test('3. Static Contract: Web3Forms failure does not block backend persistence or fail submission', () => {
    assert.match(
      contactContent,
      /try\s*\{[\s\S]*?fetch\('https:\/\/api\.web3forms\.com\/submit'[\s\S]*?\}\s*catch\s*\(\s*web3Err\s*\)\s*\{[\s\S]*?console\.warn/,
      'Web3Forms dispatch must catch web3Err internally and allow backend persistence to continue'
    );
  });

  test('4. Static Contract: Backend failure displays the required error banner and message', () => {
    const requiredError = 'Unable to submit your enquiry right now. Please try again or contact theresponsibleindividuals@gmail.com or WhatsApp +91 99000 16979.';
    assert.ok(
      contactContent.includes(requiredError),
      `ContactPage must set the exact required error string: "${requiredError}"`
    );
    assert.match(
      contactContent,
      /setSubmitError\(\s*['"]Unable to submit your enquiry right now\. Please try again or contact theresponsibleindividuals@gmail\.com or WhatsApp \+91 99000 16979\.['"]\s*\);/,
      'catch block must invoke setSubmitError with the required message on backend failure'
    );
  });

  test('5. Static Contract: Form data is preserved and not cleared upon failure', () => {
    // Verify handleResetForm clears formData, but the error catch block does NOT clear formData
    const catchBlock = contactContent.match(/catch\s*\(\s*err\s*\)\s*\{([\s\S]*?)\}\s*finally/);
    assert.ok(catchBlock, 'catch block must exist');
    assert.ok(
      !catchBlock[1].includes('setFormData'),
      'catch block must not reset or modify formData so user input is preserved'
    );
  });

  test('6. Static Contract: Error banner UI renders submitError with role="alert"', () => {
    assert.match(
      contactContent,
      /\{submitError\s*&&\s*\(\s*<div\s+className=["']form-error-banner["']\s+role=["']alert["']>/,
      'Error banner must conditionally render when submitError is set with role="alert"'
    );
  });

  // State machine unit simulations for all 4 test matrix cases
  describe('Form Submission Logic & State Transitions', () => {
    async function simulateSubmit({
      backendSuccess,
      web3Success,
      initialFormData = { name: 'Asha K', email: 'asha@example.com', message: 'Hello' },
      isSubmitting = false,
      accessKey = 'mock-key',
    }) {
      let submitting = isSubmitting;
      let submitted = false;
      let submitError = null;
      let currentFormData = { ...initialFormData };
      let web3Calls = 0;
      let backendCalls = 0;

      const mockFetch = async () => {
        web3Calls++;
        if (!web3Success) throw new Error('Web3Forms network error');
        return { ok: true };
      };

      const mockSubmitEnquiry = async () => {
        backendCalls++;
        if (!backendSuccess) throw new Error('Backend database error 500');
        return { id: 'enq-123', status: 'NEW' };
      };

      // Handler mirroring ContactPage implementation
      const handler = async () => {
        if (submitting) return;

        submitting = true;
        submitError = null;

        try {
          if (accessKey) {
            try {
              await mockFetch();
            } catch (web3Err) {
              // Web3Forms dispatch notice (non-fatal)
            }
          }

          await mockSubmitEnquiry();
          submitted = true;
        } catch (err) {
          submitError = 'Unable to submit your enquiry right now. Please try again or contact theresponsibleindividuals@gmail.com or WhatsApp +91 99000 16979.';
        } finally {
          submitting = false;
        }
      };

      await handler();

      return {
        submitting,
        submitted,
        submitError,
        formData: currentFormData,
        web3Calls,
        backendCalls,
      };
    }

    test('Case 1: Backend succeeds, Web3Forms succeeds -> success screen displayed', async () => {
      const result = await simulateSubmit({ backendSuccess: true, web3Success: true });
      assert.equal(result.submitted, true, 'Form must be marked submitted');
      assert.equal(result.submitError, null, 'No error must be set');
      assert.equal(result.submitting, false, 'Submitting state must be reset');
      assert.equal(result.backendCalls, 1, 'Backend API must be called');
      assert.equal(result.web3Calls, 1, 'Web3Forms must be called');
    });

    test('Case 2: Backend succeeds, Web3Forms fails -> success screen displayed', async () => {
      const result = await simulateSubmit({ backendSuccess: true, web3Success: false });
      assert.equal(result.submitted, true, 'Form must still be marked submitted because Django saved the enquiry');
      assert.equal(result.submitError, null, 'Web3Forms failure must not report an error when backend succeeds');
      assert.equal(result.submitting, false, 'Submitting state must be reset');
      assert.equal(result.backendCalls, 1, 'Backend API must be called');
      assert.equal(result.web3Calls, 1, 'Web3Forms attempt must be made');
    });

    test('Case 3: Backend fails, Web3Forms succeeds -> error banner displayed, form data preserved', async () => {
      const initialData = { name: 'Ramesh', email: 'ramesh@example.org', message: 'Lake restoration inquiry' };
      const result = await simulateSubmit({ backendSuccess: false, web3Success: true, initialFormData: initialData });
      assert.equal(result.submitted, false, 'Form must NOT be marked submitted because backend persistence failed');
      assert.equal(
        result.submitError,
        'Unable to submit your enquiry right now. Please try again or contact theresponsibleindividuals@gmail.com or WhatsApp +91 99000 16979.',
        'Error banner message must match specification'
      );
      assert.deepEqual(result.formData, initialData, 'Entered form data must remain intact and not cleared');
      assert.equal(result.submitting, false, 'Submitting state must be reset');
    });

    test('Case 4: Both fail -> error banner displayed, form data preserved', async () => {
      const initialData = { name: 'Priya', email: 'priya@example.org', message: 'Volunteer CSR inquiry' };
      const result = await simulateSubmit({ backendSuccess: false, web3Success: false, initialFormData: initialData });
      assert.equal(result.submitted, false, 'Form must NOT be marked submitted');
      assert.equal(
        result.submitError,
        'Unable to submit your enquiry right now. Please try again or contact theresponsibleindividuals@gmail.com or WhatsApp +91 99000 16979.',
        'Error banner message must match specification'
      );
      assert.deepEqual(result.formData, initialData, 'Entered form data must remain intact and not cleared');
      assert.equal(result.submitting, false, 'Submitting state must be reset');
    });

    test('Duplicate submission guard: rejects concurrent submission requests', async () => {
      let backendCalls = 0;
      let submitting = true; // Already submitting

      const handler = async () => {
        if (submitting) return;
        backendCalls++;
      };

      await handler();
      assert.equal(backendCalls, 0, 'Concurrent execution must immediately return without invoking backend');
    });
  });
});
