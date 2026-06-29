window.formspree = window.formspree || function () { (formspree.q = formspree.q || []).push(arguments); };

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  const successPanel = document.getElementById('successPanel');
  const submitBtn = document.getElementById('submitBtn');
  const resetFormBtn = document.getElementById('resetFormBtn');
  const messageTextarea = document.getElementById('message');
  const charCountLabel = document.getElementById('charCount');

  // Input fields to validate
  const inputs = form.querySelectorAll('input, select, textarea');

  // Track if user has attempted to submit (forces validation on all fields)
  let submissionAttempted = false;

  // Real-time character counter for the textarea
  const MAX_CHARS = 500;
  messageTextarea.addEventListener('input', () => {
    const currentLength = messageTextarea.value.length;
    charCountLabel.textContent = `${currentLength} / ${MAX_CHARS}`;
    
    // Limit to MAX_CHARS programmatically if user bypasses
    if (currentLength > MAX_CHARS) {
      messageTextarea.value = messageTextarea.value.substring(0, MAX_CHARS);
      charCountLabel.textContent = `${MAX_CHARS} / ${MAX_CHARS}`;
    }
  });

  // Check validity and update visual cues for a specific field
  function validateField(input) {
    const control = input.closest('.input-control');
    if (!control) return;

    const isValid = input.checkValidity();

    if (isValid) {
      control.classList.remove('is-invalid');
      control.classList.add('is-valid');
    } else {
      control.classList.remove('is-valid');
      control.classList.add('is-invalid');
      
      // Update custom validation message check
      updateErrorMessage(input);
    }
  }

  // Set friendly custom error messages for validation states
  function updateErrorMessage(input) {
    const errorEl = document.getElementById(`${input.id}Error`);
    if (!errorEl) return;

    if (input.validity.valueMissing) {
      errorEl.textContent = 'This field is required.';
    } else if (input.validity.typeMismatch && input.type === 'email') {
      errorEl.textContent = 'Please enter a valid email address.';
    } else if (input.validity.tooShort) {
      errorEl.textContent = `Must be at least ${input.getAttribute('minlength')} characters long.`;
    } else if (input.validity.patternMismatch) {
      if (input.id === 'fullName') {
        errorEl.textContent = 'Name must be 3-50 characters, containing only letters and spaces.';
      } else if (input.id === 'phone') {
        errorEl.textContent = 'Please enter a valid phone number (minimum 7 digits, e.g. +1 555-019-2834).';
      } else {
        errorEl.textContent = 'Invalid format.';
      }
    }
  }

  // Setup validation listeners for each input field
  inputs.forEach(input => {
    // Validate on blur (once they leave the field)
    input.addEventListener('blur', () => {
      validateField(input);
    });

    // Validate on input/change but only if user has already typed/interacted or attempted submit
    input.addEventListener('input', () => {
      const control = input.closest('.input-control');
      const hasInteracted = control.classList.contains('is-valid') || control.classList.contains('is-invalid');
      
      if (hasInteracted || submissionAttempted) {
        validateField(input);
      }
    });

    // Handle select dropdown change specifically
    if (input.tagName === 'SELECT') {
      input.addEventListener('change', () => {
        validateField(input);
      });
    }
  });

  // Initialize Formspree AJAX submission
  formspree('initForm', {
    formElement: '#contactForm',
    formId: 'xqevleqj',
    onSubmit: (context) => {
      submissionAttempted = true;

      // Run validation across all fields
      let isFormValid = true;
      let firstInvalidInput = null;

      inputs.forEach(input => {
        validateField(input);
        if (!input.checkValidity()) {
          isFormValid = false;
          if (!firstInvalidInput) {
            firstInvalidInput = input;
          }
        }
      });

      // If form is invalid, focus the first problematic input field
      if (!isFormValid) {
        if (firstInvalidInput) {
          firstInvalidInput.focus();
        }
        context.event.preventDefault(); // Prevents the AJAX submission
        return;
      }

      // Form is valid - Trigger submission loading states
      submitBtn.disabled = true;
      submitBtn.classList.add('submitting');
    },
    onSuccess: (context, result) => {
      submitBtn.classList.remove('submitting');
      submitBtn.classList.add('success');

      // Briefly show button success state, then flip to success panel
      setTimeout(() => {
        form.classList.add('hidden');
        successPanel.classList.remove('hidden');
      }, 800);
    },
    onError: (context, error) => {
      submitBtn.disabled = false;
      submitBtn.classList.remove('submitting');

      // Map Formspree server-side validation errors back to our custom styles
      if (error && error.body && Array.isArray(error.body.errors)) {
        error.body.errors.forEach(err => {
          const input = form.querySelector(`[name="${err.field}"]`);
          if (input) {
            const control = input.closest('.input-control');
            if (control) {
              control.classList.remove('is-valid');
              control.classList.add('is-invalid');
              
              const errorEl = document.getElementById(`${input.id}Error`);
              if (errorEl) {
                errorEl.textContent = err.message || 'Invalid value.';
              }
            }
          }
        });
      }
    }
  });

  // Reset the form back to its initial clean state
  resetFormBtn.addEventListener('click', () => {
    // Reset form values
    form.reset();
    submissionAttempted = false;
    
    // Clear validation classes
    inputs.forEach(input => {
      const control = input.closest('.input-control');
      if (control) {
        control.classList.remove('is-valid', 'is-invalid');
      }
    });

    // Reset character counter
    charCountLabel.textContent = `0 / ${MAX_CHARS}`;

    // Reset submit button state
    submitBtn.disabled = false;
    submitBtn.classList.remove('submitting', 'success');

    // Toggle panels visibility
    successPanel.classList.add('hidden');
    form.classList.remove('hidden');
  });
});
