/* =========================================================
   contact.js - iletişim formu
   - Gönderimde JavaScript ile doğrulama (preventDefault)
   - Hata mesajları ilgili alanın hemen altında gösterilir
   - Form taslağı localStorage'a kaydedilir
   - Başarılı gönderimde kullanıcıya geri bildirim (textContent ile)
   ========================================================= */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGE_MAX_LENGTH = 500;

// Her alan için doğrulama kuralı: hata varsa mesaj, yoksa boş metin döndürür
const validationRules = {
  fullName(field) {
    const value = field.value.trim();
    if (value === "") return "Lütfen adınızı ve soyadınızı yazın.";
    if (value.length < 3) return "Ad soyad en az 3 karakter olmalıdır.";
    return "";
  },
  email(field) {
    const value = field.value.trim();
    if (value === "") return "Lütfen e-posta adresinizi yazın.";
    if (!EMAIL_PATTERN.test(value)) return "Geçerli bir e-posta adresi girin (ör. ad@ornek.com).";
    return "";
  },
  subject(field) {
    return field.value === "" ? "Lütfen bir konu seçin." : "";
  },
  message(field) {
    const length = field.value.trim().length;
    if (length === 0) return "Lütfen mesajınızı yazın.";
    if (length < 20) return `Mesajınız en az 20 karakter olmalıdır (şu an ${length}).`;
    if (length > MESSAGE_MAX_LENGTH) return `Mesajınız en fazla ${MESSAGE_MAX_LENGTH} karakter olabilir.`;
    return "";
  },
  consent(field) {
    return field.checked ? "" : "Devam etmek için onay kutusunu işaretleyin.";
  },
};

function showFieldError(field, message) {
  const errorElement = document.getElementById(`${field.id}Error`);
  errorElement.textContent = message;
  field.classList.toggle("is-invalid", message !== "");
  field.setAttribute("aria-invalid", String(message !== ""));
}

function validateField(field) {
  const errorMessage = validationRules[field.id](field);
  showFieldError(field, errorMessage);
  return errorMessage === "";
}

function updateCharacterCounter(messageField) {
  const counter = document.getElementById("messageCounter");
  const length = messageField.value.length;
  counter.textContent = `${length} / ${MESSAGE_MAX_LENGTH}`;
  counter.classList.toggle("is-over", length > MESSAGE_MAX_LENGTH);
}

/* ---------- Taslak (localStorage) ---------- */

function saveDraft(form) {
  const draft = {
    fullName: form.fullName.value,
    email: form.email.value,
    subject: form.subject.value,
    message: form.message.value,
  };
  localStorage.setItem(STORAGE_KEYS.contactDraft, JSON.stringify(draft));
}

function restoreDraft(form) {
  let draft = null;
  try {
    draft = JSON.parse(localStorage.getItem(STORAGE_KEYS.contactDraft));
  } catch {
    draft = null;
  }
  if (!draft) return;

  form.fullName.value = draft.fullName || "";
  form.email.value = draft.email || "";
  form.subject.value = draft.subject || "";
  form.message.value = draft.message || "";
}

/* ---------- Başarı mesajı ---------- */

function showSuccessMessage(form) {
  const successBox = document.getElementById("formSuccess");
  const subjectText = form.subject.options[form.subject.selectedIndex].textContent;

  // Kullanıcı girdisi innerHTML ile değil textContent ile yazılır (XSS koruması)
  successBox.replaceChildren();
  const title = document.createElement("p");
  title.textContent = `Teşekkürler ${form.fullName.value.trim()}! Mesajınız alındı.`;
  const detail = document.createElement("p");
  detail.textContent = `"${subjectText}" konulu mesajınıza ${form.email.value.trim()} adresinden dönüş yapacağız.`;
  successBox.append(title, detail);
  successBox.hidden = false;
  successBox.focus();
}

function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  // JavaScript çalışıyorsa tarayıcının kendi baloncuk mesajlarını kapatıp
  // kendi hata mesajlarımızı gösteriyoruz. JS kapalıysa HTML nitelikleri
  // (required, minlength, type="email") yine doğrulama yapar.
  form.noValidate = true;

  const fields = ["fullName", "email", "subject", "message", "consent"].map((id) =>
    document.getElementById(id)
  );
  const messageField = document.getElementById("message");
  const successBox = document.getElementById("formSuccess");
  successBox.tabIndex = -1;

  restoreDraft(form);
  updateCharacterCounter(messageField);

  // input: yazarken taslağı kaydet; daha önce hata gösterilmişse anında yeniden kontrol et
  form.addEventListener("input", (event) => {
    const field = event.target;
    if (field === messageField) updateCharacterCounter(messageField);
    if (field.classList.contains("is-invalid")) validateField(field);
    successBox.hidden = true;
    saveDraft(form);
  });

  // focusout: kullanıcı alandan çıkınca o alanı doğrula (blur olayı kabarcıklanmaz)
  form.addEventListener("focusout", (event) => {
    const field = event.target;
    if (fields.includes(field) && field.type !== "checkbox" && field.value !== "") {
      validateField(field);
    }
  });

  // submit: tüm alanları doğrula, hata varsa gönderimi durdur
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const results = fields.map((field) => validateField(field));
    const firstInvalidField = fields.find((field, index) => !results[index]);

    if (firstInvalidField) {
      firstInvalidField.focus();
      return;
    }

    // Gerçek bir sunucu olmadığı için gönderim burada simüle edilir
    showSuccessMessage(form);
    localStorage.removeItem(STORAGE_KEYS.contactDraft);
    form.reset();
    updateCharacterCounter(messageField);
    fields.forEach((field) => showFieldError(field, ""));
  });
}

document.addEventListener("DOMContentLoaded", setupContactForm);
