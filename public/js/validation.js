/**
 * Obituary Management Platform - Client Side Scripts & Form Validation
 */

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation Toggle
  const mobileToggle = document.getElementById('mobileNavToggle');
  const navLinks = document.getElementById('navLinks');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('show');
    });
  }

  // Form Validation
  const obituaryForm = document.getElementById('obituaryForm');

  if (obituaryForm) {
    const nameInput = document.getElementById('name');
    const dobInput = document.getElementById('date_of_birth');
    const dodInput = document.getElementById('date_of_death');
    const authorInput = document.getElementById('author');
    const contentInput = document.getElementById('content');

    const validateField = (input, validator, errorMsg) => {
      const errorElement = document.getElementById(`${input.id}-error`);
      const isValid = validator(input.value.trim());

      if (!isValid) {
        input.classList.add('is-invalid');
        if (errorElement) {
          errorElement.textContent = errorMsg;
          errorElement.style.display = 'block';
        }
      } else {
        input.classList.remove('is-invalid');
        if (errorElement) {
          errorElement.textContent = '';
          errorElement.style.display = 'none';
        }
      }
      return isValid;
    };

    // Validators
    const isNotEmpty = (val) => val.length > 0;
    const isMaxLength100 = (val) => val.length > 0 && val.length <= 100;
    const isMinLength10 = (val) => val.length >= 10;

    const areDatesValid = () => {
      const dobVal = dobInput.value;
      const dodVal = dodInput.value;
      const dodError = document.getElementById('date_of_death-error');

      if (!dobVal || !dodVal) return true; // Let required validator catch empty fields

      const dob = new Date(dobVal);
      const dod = new Date(dodVal);

      if (dob > dod) {
        dodInput.classList.add('is-invalid');
        if (dodError) {
          dodError.textContent = 'Date of death cannot be earlier than date of birth.';
          dodError.style.display = 'block';
        }
        return false;
      } else {
        dodInput.classList.remove('is-invalid');
        if (dodError) {
          dodError.textContent = '';
          dodError.style.display = 'none';
        }
        return true;
      }
    };

    // Attach Blur Listeners
    if (nameInput) {
      nameInput.addEventListener('blur', () => {
        validateField(nameInput, isMaxLength100, 'Full name is required (max 100 characters).');
      });
    }

    if (authorInput) {
      authorInput.addEventListener('blur', () => {
        validateField(authorInput, isMaxLength100, 'Author name is required (max 100 characters).');
      });
    }

    if (contentInput) {
      contentInput.addEventListener('blur', () => {
        validateField(contentInput, isMinLength10, 'Obituary content must be at least 10 characters.');
      });
    }

    // Media Upload Drag & Drop and Preview Logic
    const imageInput = document.getElementById('image');
    const uploadZone = document.getElementById('mediaUploadZone');
    const previewContainer = document.getElementById('mediaPreviewContainer');
    const previewImg = document.getElementById('mediaPreviewImg');
    const previewFilename = document.getElementById('mediaPreviewFilename');
    const previewRemoveBtn = document.getElementById('mediaPreviewRemoveBtn');
    const formResetBtn = document.getElementById('formResetBtn');

    if (imageInput && uploadZone && previewContainer) {
      const handleFile = (file) => {
        if (!file) return;
        if (!file.type.match('image.*')) {
          alert('Please select a valid image file (JPEG, PNG, WEBP, GIF, SVG).');
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          alert('Selected image size exceeds the 5MB limit.');
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          if (previewImg) previewImg.src = e.target.result;
          if (previewFilename) previewFilename.textContent = file.name;
          previewContainer.style.display = 'flex';
          uploadZone.style.display = 'none';
        };
        reader.readAsDataURL(file);
      };

      imageInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          handleFile(e.target.files[0]);
        }
      });

      ['dragenter', 'dragover'].forEach(eventName => {
        uploadZone.addEventListener(eventName, (e) => {
          e.preventDefault();
          e.stopPropagation();
          uploadZone.classList.add('dragover');
        }, false);
      });

      ['dragleave', 'drop'].forEach(eventName => {
        uploadZone.addEventListener(eventName, (e) => {
          e.preventDefault();
          e.stopPropagation();
          uploadZone.classList.remove('dragover');
        }, false);
      });

      uploadZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files && files.length > 0) {
          imageInput.files = files;
          handleFile(files[0]);
        }
      });

      if (previewRemoveBtn) {
        previewRemoveBtn.addEventListener('click', () => {
          imageInput.value = '';
          previewContainer.style.display = 'none';
          uploadZone.style.display = 'block';
          if (previewImg) previewImg.src = '';
        });
      }

      if (formResetBtn) {
        formResetBtn.addEventListener('click', () => {
          imageInput.value = '';
          previewContainer.style.display = 'none';
          uploadZone.style.display = 'block';
          if (previewImg) previewImg.src = '';
        });
      }
    }

    // Submit Listener
    obituaryForm.addEventListener('submit', (event) => {
      let isFormValid = true;

      if (nameInput && !validateField(nameInput, isMaxLength100, 'Full name is required (max 100 characters).')) {
        isFormValid = false;
      }

      if (dobInput && !validateField(dobInput, isNotEmpty, 'Date of birth is required.')) {
        isFormValid = false;
      }

      if (dodInput && !validateField(dodInput, isNotEmpty, 'Date of death is required.')) {
        isFormValid = false;
      }

      if (!areDatesValid()) {
        isFormValid = false;
      }

      if (authorInput && !validateField(authorInput, isMaxLength100, 'Author name is required (max 100 characters).')) {
        isFormValid = false;
      }

      if (contentInput && !validateField(contentInput, isMinLength10, 'Obituary content must be at least 10 characters.')) {
        isFormValid = false;
      }

      if (!isFormValid) {
        event.preventDefault();
        // Focus first invalid element
        const firstInvalid = obituaryForm.querySelector('.is-invalid');
        if (firstInvalid) {
          firstInvalid.focus();
        }
      }
    });
  }

  // Copy Link Button Feature
  const copyBtn = document.getElementById('copyShareLinkBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const urlToCopy = copyBtn.getAttribute('data-url') || window.location.href;
      try {
        await navigator.clipboard.writeText(urlToCopy);
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>
          Link Copied!
        `;
        copyBtn.style.backgroundColor = '#16a34a';

        setTimeout(() => {
          copyBtn.innerHTML = originalText;
          copyBtn.style.backgroundColor = '';
        }, 2500);
      } catch (err) {
        console.error('Failed to copy link: ', err);
      }
    });
  }
});
