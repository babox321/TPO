"use strict";

const actionMessages = {
  login: "La pantalla de inicio de sesión estará disponible próximamente.",
  signup: "La creación de cuenta estará disponible próximamente.",
  terms: "Los Términos estarán disponibles próximamente.",
  privacy: "Las Políticas de Privacidad estarán disponibles próximamente.",
};

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const message = actionMessages[button.dataset.action];
    const feedbackTarget =
      document.querySelector("#login-feedback") ||
      document.querySelector("#create-account-feedback");

    if (!message || !feedbackTarget) {
      return;
    }

    feedbackTarget.textContent = message;
    feedbackTarget.hidden = false;
  });
});

const loginForm = document.querySelector("#login-form");

if (loginForm) {
  const emailInput = loginForm.querySelector("#login-email");
  const passwordInput = loginForm.querySelector("#login-password");
  const passwordToggle = document.querySelector(".login-password-toggle");
  const feedback = loginForm.querySelector("#login-feedback");

  passwordToggle?.addEventListener("click", () => {
    const shouldShowPassword = passwordInput.type === "password";
    passwordInput.type = shouldShowPassword ? "text" : "password";
    passwordToggle.setAttribute("aria-pressed", String(shouldShowPassword));
    passwordToggle.setAttribute(
      "aria-label",
      shouldShowPassword ? "Ocultar contraseña" : "Mostrar contraseña",
    );
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    emailInput.removeAttribute("aria-invalid");

    if (!emailInput.value.trim()) {
      feedback.textContent = "Ingresá tu correo electrónico.";
      emailInput.setAttribute("aria-invalid", "true");
      feedback.hidden = false;
      emailInput.focus();
      return;
    }

    if (!emailInput.validity.valid) {
      feedback.textContent = "Ingresá un correo electrónico válido.";
      emailInput.setAttribute("aria-invalid", "true");
      feedback.hidden = false;
      emailInput.focus();
      return;
    }

    feedback.textContent = "";
    feedback.hidden = true;
    window.location.href = "landing-page.html";
  });

  emailInput.addEventListener("input", () => {
    emailInput.removeAttribute("aria-invalid");
    feedback.textContent = "";
    feedback.hidden = true;
  });
}

const recoveryForm = document.querySelector("#recovery-form");

if (recoveryForm) {
  const emailInput = recoveryForm.querySelector("#recovery-email");
  const feedback = document.querySelector("#recovery-feedback");

  recoveryForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!emailInput.value.trim()) {
      feedback.textContent = "Ingresá tu correo electrónico.";
      feedback.dataset.state = "error";
      emailInput.setAttribute("aria-invalid", "true");
      feedback.hidden = false;
      emailInput.focus();
      return;
    }

    if (!emailInput.validity.valid) {
      feedback.textContent = "Ingresá un correo electrónico válido.";
      feedback.dataset.state = "error";
      emailInput.setAttribute("aria-invalid", "true");
      feedback.hidden = false;
      emailInput.focus();
      return;
    }

    emailInput.removeAttribute("aria-invalid");
    sessionStorage.setItem("nido-verification-email", emailInput.value.trim());
    window.location.href = "verificacion-correo.html";
  });

  emailInput.addEventListener("input", () => {
    emailInput.removeAttribute("aria-invalid");
    feedback.textContent = "";
    feedback.hidden = true;
    delete feedback.dataset.state;
  });
}

const verificationScreen = document.querySelector(".pantalla-verificacion-correo");

if (verificationScreen) {
  const recipient = document.querySelector("#verification-email");
  const resendButton = document.querySelector("#verification-resend");
  const countdown = document.querySelector("#verification-countdown");
  const resendStatus = document.querySelector("#verification-resend-status");
  const savedEmail = sessionStorage.getItem("nido-verification-email");

  if (savedEmail) {
    recipient.textContent = savedEmail;
  }

  let secondsRemaining = 45;
  let countdownTimer;

  const updateCountdown = () => {
    countdown.textContent = String(secondsRemaining);
    resendButton.disabled = secondsRemaining > 0;
  };

  const startCountdown = () => {
    window.clearInterval(countdownTimer);
    secondsRemaining = 45;
    resendButton.replaceChildren(
      document.createTextNode("Reenviar en "),
      countdown,
      document.createTextNode("s"),
    );
    updateCountdown();

    countdownTimer = window.setInterval(() => {
      secondsRemaining -= 1;
      updateCountdown();

      if (secondsRemaining <= 0) {
        window.clearInterval(countdownTimer);
        resendButton.textContent = "Reenviar correo";
      }
    }, 1000);
  };

  startCountdown();

  resendButton.addEventListener("click", () => {
    if (resendButton.disabled) {
      return;
    }

    resendStatus.textContent = "El reenvío de correo todavía no está conectado.";
    startCountdown();
  });
}

const newAccountVerificationScreen = document.querySelector(
  ".pantalla-verificacion-nueva-cuenta",
);

if (newAccountVerificationScreen) {
  const verificationForm = document.querySelector("#new-account-verification-form");
  const digitInputs = Array.from(
    verificationForm.querySelectorAll(".campos-codigo-verificacion input"),
  );
  const feedback = document.querySelector("#new-account-verification-feedback");
  const countdown = document.querySelector("#new-account-verification-countdown");
  const resendButton = document.querySelector("#new-account-verification-resend");
  const email = document.querySelector("#new-account-verification-email");
  const savedEmail = sessionStorage.getItem("nido-verification-email");
  let secondsRemaining = 299;

  if (savedEmail) {
    email.textContent = savedEmail;
  }

  const updateCountdown = () => {
    const minutes = Math.floor(secondsRemaining / 60);
    const seconds = secondsRemaining % 60;
    countdown.textContent = `${String(minutes).padStart(2, "0")}:${String(
      seconds,
    ).padStart(2, "0")}`;
  };

  updateCountdown();
  const countdownTimer = window.setInterval(() => {
    if (secondsRemaining <= 1) {
      secondsRemaining = 0;
      updateCountdown();
      window.clearInterval(countdownTimer);
      feedback.textContent = "El código expiró. Solicitá uno nuevo para continuar.";
      feedback.hidden = false;
      return;
    }

    secondsRemaining -= 1;
    updateCountdown();
  }, 1000);

  const clearVerificationFeedback = () => {
    feedback.textContent = "";
    feedback.hidden = true;
    delete feedback.dataset.state;
    digitInputs.forEach((input) => input.removeAttribute("aria-invalid"));
  };

  digitInputs.forEach((input, index) => {
    input.addEventListener("input", () => {
      const digits = input.value.replace(/\D/g, "");
      if (digits.length > 1) {
        const codeDigits = digits.slice(0, digitInputs.length - index);
        codeDigits.split("").forEach((digit, offset) => {
          digitInputs[index + offset].value = digit;
        });
        clearVerificationFeedback();
        digitInputs[Math.min(index + codeDigits.length, digitInputs.length - 1)].focus();
        return;
      }

      input.value = digits;
      clearVerificationFeedback();

      if (input.value && digitInputs[index + 1]) {
        digitInputs[index + 1].focus();
      }
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "Backspace" && !input.value && digitInputs[index - 1]) {
        digitInputs[index - 1].focus();
      } else if (event.key === "ArrowLeft" && digitInputs[index - 1]) {
        event.preventDefault();
        digitInputs[index - 1].focus();
      } else if (event.key === "ArrowRight" && digitInputs[index + 1]) {
        event.preventDefault();
        digitInputs[index + 1].focus();
      }
    });

    input.addEventListener("paste", (event) => {
      event.preventDefault();
      const pastedDigits = event.clipboardData
        .getData("text")
        .replace(/\D/g, "")
        .slice(0, digitInputs.length - index);

      pastedDigits.split("").forEach((digit, offset) => {
        digitInputs[index + offset].value = digit;
      });
      clearVerificationFeedback();
      digitInputs[Math.min(index + pastedDigits.length, digitInputs.length - 1)].focus();
    });
  });

  verificationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearVerificationFeedback();

    if (secondsRemaining === 0) {
      feedback.textContent = "El código expiró. Solicitá uno nuevo para continuar.";
      feedback.hidden = false;
      return;
    }

    const firstEmptyInput = digitInputs.find((input) => !input.value);
    if (firstEmptyInput) {
      digitInputs.forEach((input) => {
        input.setAttribute("aria-invalid", String(!input.value));
      });
      feedback.textContent = "Ingresá los 6 dígitos del código.";
      feedback.hidden = false;
      firstEmptyInput.focus();
      return;
    }

    window.location.href = "landing-page.html";
  });

  resendButton.addEventListener("click", () => {
    feedback.textContent = "El reenvío de códigos todavía no está conectado.";
    feedback.dataset.state = "info";
    feedback.hidden = false;
  });
}

const newPasswordForm = document.querySelector("#new-password-form");

if (newPasswordForm) {
  const passwordInput = newPasswordForm.querySelector("#new-password");
  const confirmationInput = newPasswordForm.querySelector("#confirm-password");
  const strengthPanel = document.querySelector("#password-strength");
  const strengthText = document.querySelector("#password-strength-text");
  const strengthCount = document.querySelector("#password-strength-count");
  const matchIndicator = document.querySelector("#password-match-indicator");
  const feedback = document.querySelector("#password-feedback");

  const updatePasswordState = () => {
    const password = passwordInput.value;
    const confirmedPassword = confirmationInput.value;
    const criteria = [
      password.length >= 8,
      /\p{Lu}/u.test(password),
      /\p{N}/u.test(password),
      /[^\p{L}\p{N}]/u.test(password),
    ];
    const score = criteria.filter(Boolean).length;
    const requiredRulesMet = criteria[0] && criteria[1] && criteria[2];
    document.querySelector('[data-password-rule="length"]').dataset.valid = String(criteria[0]);
    document.querySelector('[data-password-rule="uppercase-number"]').dataset.valid = String(
      criteria[1] && criteria[2],
    );
    document.querySelector('[data-password-rule="special"]').dataset.valid = String(criteria[3]);
    const strength = !password
      ? "empty"
      : score >= 4
        ? "very-strong"
        : score >= 3
          ? "strong"
          : score >= 2
            ? "fair"
            : "weak";

    strengthPanel.dataset.strength = strength;
    strengthText.textContent = `Seguridad: ${
      strength === "empty"
        ? "—"
        : strength === "very-strong"
          ? "Muy fuerte"
          : strength === "strong"
            ? "Fuerte"
            : strength === "fair"
              ? "Media"
              : "Baja"
    }`;
    strengthCount.textContent = `${score} / 4`;

    const passwordsMatch =
      confirmedPassword.length > 0 && password === confirmedPassword;
    matchIndicator.hidden = !passwordsMatch;
    confirmationInput.setAttribute(
      "aria-invalid",
      String(confirmedPassword.length > 0 && !passwordsMatch),
    );

    return {
      hasRequiredRules: requiredRulesMet,
      passwordsMatch,
    };
  };

  newPasswordForm.querySelectorAll("[data-password-toggle]").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const targetInput = document.getElementById(toggle.dataset.passwordToggle);
      const shouldShowPassword = targetInput.type === "password";
      targetInput.type = shouldShowPassword ? "text" : "password";
      toggle.setAttribute("aria-pressed", String(shouldShowPassword));
      toggle.setAttribute(
        "aria-label",
        shouldShowPassword
          ? toggle.dataset.passwordToggle === "new-password"
            ? "Ocultar nueva contraseña"
            : "Ocultar confirmación de contraseña"
          : toggle.dataset.passwordToggle === "new-password"
            ? "Mostrar nueva contraseña"
            : "Mostrar confirmación de contraseña",
      );
    });
  });

  [passwordInput, confirmationInput].forEach((input) => {
    input.addEventListener("input", () => {
      const passwordState = updatePasswordState();
      feedback.hidden = true;
      feedback.textContent = "";
      delete feedback.dataset.state;

      if (passwordState.hasRequiredRules) {
        passwordInput.removeAttribute("aria-invalid");
      }

      if (confirmationInput.value && passwordState.passwordsMatch) {
        confirmationInput.removeAttribute("aria-invalid");
      }
    });
  });

  newPasswordForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const password = passwordInput.value;
    const confirmation = confirmationInput.value;
    const passwordState = updatePasswordState();

    passwordInput.setAttribute(
      "aria-invalid",
      String(!passwordState.hasRequiredRules),
    );
    confirmationInput.setAttribute(
      "aria-invalid",
      String(!confirmation || !passwordState.passwordsMatch),
    );

    if (!password) {
      feedback.textContent = "Ingresá una nueva contraseña.";
      passwordInput.focus();
    } else if (!passwordState.hasRequiredRules) {
      feedback.textContent =
        "La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.";
      passwordInput.focus();
    } else if (!confirmation) {
      feedback.textContent = "Confirmá tu nueva contraseña.";
      confirmationInput.focus();
    } else if (!passwordState.passwordsMatch) {
      feedback.textContent = "Las contraseñas no coinciden.";
      confirmationInput.focus();
    } else {
      feedback.textContent = "El cambio de contraseña todavía no está conectado.";
      feedback.dataset.state = "info";
    }

    feedback.hidden = false;
  });
}

const createAccountForm = document.querySelector("#create-account-form");

if (createAccountForm) {
  const nameInput = createAccountForm.querySelector("#create-account-name");
  const emailInput = createAccountForm.querySelector("#create-account-email");
  const passwordInput = createAccountForm.querySelector("#create-account-password");
  const confirmationInput = createAccountForm.querySelector("#create-account-confirm");
  const termsInput = createAccountForm.querySelector("#create-account-terms");
  const feedback = document.querySelector("#create-account-feedback");

  createAccountForm.querySelectorAll("[data-toggle-password]").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const targetInput = document.getElementById(toggle.dataset.togglePassword);
      const shouldShowPassword = targetInput.type === "password";
      targetInput.type = shouldShowPassword ? "text" : "password";
      toggle.setAttribute("aria-pressed", String(shouldShowPassword));
      toggle.setAttribute(
        "aria-label",
        shouldShowPassword
          ? toggle.dataset.togglePassword === "create-account-password"
            ? "Ocultar contraseña"
            : "Ocultar confirmación de contraseña"
          : toggle.dataset.togglePassword === "create-account-password"
            ? "Mostrar contraseña"
            : "Mostrar confirmación de contraseña",
      );
    });
  });

  createAccountForm.addEventListener("submit", (event) => {
    event.preventDefault();

    [nameInput, emailInput, passwordInput, confirmationInput, termsInput].forEach((input) => {
      input.removeAttribute("aria-invalid");
    });

    if (!nameInput.value.trim()) {
      feedback.textContent = "Ingresá tu nombre completo.";
      nameInput.setAttribute("aria-invalid", "true");
      nameInput.focus();
    } else if (!emailInput.value.trim()) {
      feedback.textContent = "Ingresá tu correo electrónico.";
      emailInput.setAttribute("aria-invalid", "true");
      emailInput.focus();
    } else if (!emailInput.validity.valid) {
      feedback.textContent = "Ingresá un correo electrónico válido.";
      emailInput.setAttribute("aria-invalid", "true");
      emailInput.focus();
    } else if (passwordInput.value.length < 8) {
      feedback.textContent = "La contraseña debe tener al menos 8 caracteres.";
      passwordInput.setAttribute("aria-invalid", "true");
      passwordInput.focus();
    } else if (!confirmationInput.value) {
      feedback.textContent = "Confirmá tu contraseña.";
      confirmationInput.setAttribute("aria-invalid", "true");
      confirmationInput.focus();
    } else if (passwordInput.value !== confirmationInput.value) {
      feedback.textContent = "Las contraseñas no coinciden.";
      confirmationInput.setAttribute("aria-invalid", "true");
      confirmationInput.focus();
    } else if (!termsInput.checked) {
      feedback.textContent = "Tenés que aceptar los términos y condiciones para continuar.";
      termsInput.setAttribute("aria-invalid", "true");
      termsInput.focus();
    } else {
      sessionStorage.setItem("nido-verification-email", emailInput.value.trim());
      window.location.href = "verificar-correo-nueva-cuenta.html";
      return;
    }

    feedback.hidden = false;
  });

  createAccountForm.addEventListener("input", (event) => {
    event.target.removeAttribute("aria-invalid");
    feedback.hidden = true;
    feedback.textContent = "";
    delete feedback.dataset.state;
  });

  termsInput.addEventListener("change", () => {
    termsInput.removeAttribute("aria-invalid");
    feedback.hidden = true;
    feedback.textContent = "";
    delete feedback.dataset.state;
  });
}

const favoritePlacesStorageKey = "nido-favorite-place-ids";

const getSavedFavoritePlaceIds = () => {
  const savedPlaceIds = localStorage.getItem(favoritePlacesStorageKey);
  return savedPlaceIds ? JSON.parse(savedPlaceIds) : [];
};

const setFavoriteButtonState = (button, isSaved, placeName) => {
  button.setAttribute("aria-pressed", String(isSaved));
  button.setAttribute(
    "aria-label",
    `${isSaved ? "Quitar de favoritos" : "Guardar"} ${placeName}`,
  );
};

const exploreScreen = document.querySelector(".pantalla-inicio");

if (exploreScreen) {
  const searchForm = exploreScreen.querySelector("#explore-search-form");
  const searchInput = exploreScreen.querySelector("#explore-search");
  const filterToggle = exploreScreen.querySelector("#explore-filter-toggle");
  const filterPanel = exploreScreen.querySelector("#explore-filters");
  const filterButtons = Array.from(exploreScreen.querySelectorAll("[data-filter]"));
  const activityButtons = Array.from(
    exploreScreen.querySelectorAll("button[data-activity]"),
  );
  const placeCards = Array.from(exploreScreen.querySelectorAll("[data-place-card]"));
  const emptyState = exploreScreen.querySelector("#explore-empty-state");
  const resultsStatus = exploreScreen.querySelector("#explore-results-status");
  const placeFiltersKey = "nido-place-filters";
  const savedPlaceFilters = sessionStorage.getItem(placeFiltersKey);
  let appliedPlaceFilters = savedPlaceFilters
    ? JSON.parse(savedPlaceFilters)
    : null;
  let selectedActivity = appliedPlaceFilters?.activity?.[0] || "solo";
  const savedFavoritePlaceIds = new Set(getSavedFavoritePlaceIds());

  const updateActivityButtons = () => {
    activityButtons.forEach((button) => {
      const isSelected = button.dataset.activity === selectedActivity;
      button.classList.toggle("actividad-seleccionada", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
  };

  const updatePlaces = () => {
    const query = searchInput.value.trim().toLocaleLowerCase("es");
    const activeFilters = filterButtons
      .filter((button) => button.getAttribute("aria-pressed") === "true")
      .map((button) => button.dataset.filter);
    const activityFilter = {
      solo: "quiet",
      group: "group",
      outlet: "outlets",
    }[selectedActivity];
    let visibleCount = 0;

    placeCards.forEach((card) => {
      const searchableText =
        `${card.dataset.name} ${card.textContent}`.toLocaleLowerCase("es");
      const amenities = card.dataset.amenities.split(/\s+/);
      const cardActivities = card.dataset.placeActivities.split(/\s+/);
      const cardPowerOptions = card.dataset.power.split(/\s+/);
      const cardFurnitureOptions = card.dataset.furniture.split(/\s+/);
      const matchesQuery = !query || searchableText.includes(query);
      const matchesFilters = activeFilters.every((filter) =>
        amenities.includes(filter),
      );
      const matchesActivity = appliedPlaceFilters
        ? !appliedPlaceFilters.activity.length ||
          appliedPlaceFilters.activity.some((activity) =>
            cardActivities.includes(activity),
          )
        : amenities.includes(activityFilter);
      const matchesSavedNoise =
        !appliedPlaceFilters ||
        !appliedPlaceFilters.noise ||
        card.dataset.noise === appliedPlaceFilters.noise;
      const matchesSavedPower =
        !appliedPlaceFilters ||
        !appliedPlaceFilters.power.length ||
        appliedPlaceFilters.power.some((power) =>
          cardPowerOptions.includes(power),
        );
      const matchesSavedFurniture =
        !appliedPlaceFilters ||
        !appliedPlaceFilters.furniture.length ||
        appliedPlaceFilters.furniture.some((furniture) =>
          cardFurnitureOptions.includes(furniture),
        );
      const isVisible =
        matchesQuery &&
        matchesFilters &&
        matchesActivity &&
        matchesSavedNoise &&
        matchesSavedPower &&
        matchesSavedFurniture;

      card.hidden = !isVisible;
      visibleCount += Number(isVisible);
    });

    emptyState.hidden = visibleCount > 0;
    resultsStatus.textContent = `${visibleCount} ${
      visibleCount === 1 ? "lugar encontrado" : "lugares encontrados"
    }`;
  };

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    updatePlaces();
  });
  searchInput.addEventListener("input", updatePlaces);

  filterToggle.addEventListener("click", () => {
    const isExpanded = filterToggle.getAttribute("aria-expanded") === "true";
    filterToggle.setAttribute("aria-expanded", String(!isExpanded));
    filterToggle.setAttribute(
      "aria-label",
      isExpanded ? "Mostrar filtros" : "Ocultar filtros",
    );
    filterPanel.hidden = isExpanded;
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const isActive = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-pressed", String(!isActive));
      button.classList.toggle("filtro-rapido-activo", !isActive);
      updatePlaces();
    });
  });

  activityButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedActivity = button.dataset.activity;
      updateActivityButtons();
      if (appliedPlaceFilters) {
        appliedPlaceFilters.activity = [selectedActivity];
        sessionStorage.setItem(
          placeFiltersKey,
          JSON.stringify(appliedPlaceFilters),
        );
      }
      updatePlaces();
    });
  });

  exploreScreen.querySelectorAll(".boton-guardar-recomendacion").forEach((button) => {
    const placeCard = button.closest("[data-place-card]");
    const placeId = placeCard.dataset.placeId;
    const placeName = placeCard.dataset.name;
    setFavoriteButtonState(
      button,
      savedFavoritePlaceIds.has(placeId),
      placeName,
    );

    button.addEventListener("click", () => {
      const wasSaved = savedFavoritePlaceIds.has(placeId);
      if (wasSaved) {
        savedFavoritePlaceIds.delete(placeId);
      } else {
        savedFavoritePlaceIds.add(placeId);
      }
      localStorage.setItem(
        favoritePlacesStorageKey,
        JSON.stringify(Array.from(savedFavoritePlaceIds)),
      );
      setFavoriteButtonState(button, !wasSaved, placeName);
    });
  });

  updateActivityButtons();
  updatePlaces();
}


const placeFiltersForm = document.querySelector("#place-filters-form");

if (placeFiltersForm) {
  const placeFiltersKey = "nido-place-filters";
  const returnPage =
    new URLSearchParams(window.location.search).get("return") === "landing"
      ? "landing-page.html"
      : "Explora.html";
  const backLink = document.querySelector(".enlace-volver-filtros");
  const filterChoices = Array.from(
    placeFiltersForm.querySelectorAll("[data-filter-choice]"),
  );
  const feedback = placeFiltersForm.querySelector("#filters-feedback");
  const savedFilters = sessionStorage.getItem(placeFiltersKey);

  backLink.href = returnPage;

  const setChoiceState = (button, isSelected) => {
    button.classList.toggle("opcion-seleccionada", isSelected);
    if (button.getAttribute("role") === "radio") {
      button.setAttribute("aria-checked", String(isSelected));
    } else if (button.getAttribute("role") === "checkbox") {
      button.setAttribute("aria-checked", String(isSelected));
    } else {
      button.setAttribute("aria-pressed", String(isSelected));
    }
  };

  if (savedFilters) {
    const filters = JSON.parse(savedFilters);
    filterChoices.forEach((button) => {
      const filterType = button.dataset.filterChoice;
      const isSelected =
        filterType === "noise"
          ? filters.noise === button.dataset.value
          : filters[filterType].includes(button.dataset.value);
      setChoiceState(button, isSelected);
    });
  }

  filterChoices.forEach((button) => {
    button.addEventListener("click", () => {
      const filterType = button.dataset.filterChoice;
      const isRadio = button.getAttribute("role") === "radio";

      if (isRadio) {
        filterChoices
          .filter((choice) => choice.dataset.filterChoice === filterType)
          .forEach((choice) => setChoiceState(choice, choice === button));
        return;
      }

      setChoiceState(
        button,
        button.getAttribute("aria-pressed") !== "true" &&
          button.getAttribute("aria-checked") !== "true",
      );
    });
  });

  document.querySelector("#filters-clear").addEventListener("click", () => {
    filterChoices.forEach((button) => setChoiceState(button, false));
    sessionStorage.removeItem(placeFiltersKey);
    feedback.textContent = "Se limpiaron todos los filtros.";
  });

  placeFiltersForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const filters = {
      activity: filterChoices
        .filter(
          (button) =>
            button.dataset.filterChoice === "activity" &&
            button.getAttribute("aria-pressed") === "true",
        )
        .map((button) => button.dataset.value),
      noise:
        filterChoices.find(
          (button) =>
            button.dataset.filterChoice === "noise" &&
            button.getAttribute("aria-checked") === "true",
        )?.dataset.value || null,
      power: filterChoices
        .filter(
          (button) =>
            button.dataset.filterChoice === "power" &&
            button.getAttribute("aria-checked") === "true",
        )
        .map((button) => button.dataset.value),
      furniture: filterChoices
        .filter(
          (button) =>
            button.dataset.filterChoice === "furniture" &&
            button.getAttribute("aria-pressed") === "true",
        )
        .map((button) => button.dataset.value),
    };
    const hasFilters =
      filters.activity.length ||
      filters.noise ||
      filters.power.length ||
      filters.furniture.length;

    if (hasFilters) {
      sessionStorage.setItem(placeFiltersKey, JSON.stringify(filters));
    } else {
      sessionStorage.removeItem(placeFiltersKey);
    }

    window.location.href = returnPage;
  });

  const shareButton = document.querySelector("[data-filters-share]");
  shareButton.addEventListener("click", () => {
    if (!navigator.share) {
      feedback.textContent = "Compartir no está disponible en este dispositivo.";
      return;
    }

    navigator.share({ title: "Filtros de NIDO", url: window.location.href }).catch(
      (error) => {
        if (error.name !== "AbortError") {
          feedback.textContent = "No se pudo compartir esta pantalla.";
        }
      },
    );
  });
}

const resultsScreen = document.querySelector(".pantalla-resultados");

if (resultsScreen) {
  const searchForm = resultsScreen.querySelector("#results-search-form");
  const searchInput = resultsScreen.querySelector("#results-search");
  const clearSearchButton = resultsScreen.querySelector("#results-search-clear");
  const sortSelect = resultsScreen.querySelector("#results-sort-select");
  const filterButtons = Array.from(
    resultsScreen.querySelectorAll("[data-result-filter]"),
  );
  const filterCount = resultsScreen.querySelector("#results-filter-count");
  const resultsCount = resultsScreen.querySelector("#results-count");
  const emptyState = resultsScreen.querySelector("#results-empty-state");
  const placeGrid = resultsScreen.querySelector("#results-place-grid");
  const placeCards = Array.from(
    resultsScreen.querySelectorAll("[data-result-card]"),
  );
  const savedFavoritePlaceIds = new Set(getSavedFavoritePlaceIds());
  const savedFilters = sessionStorage.getItem("nido-place-filters");
  const appliedFilters = savedFilters ? JSON.parse(savedFilters) : null;

  const updateResults = () => {
    const query = searchInput.value.trim().toLocaleLowerCase("es");
    const activeFilters = filterButtons
      .filter((button) => button.getAttribute("aria-pressed") === "true")
      .map((button) => button.dataset.resultFilter);
    let visibleCount = 0;

    placeCards.forEach((card) => {
      const amenities = card.dataset.amenities.split(/\s+/);
      const activities = card.dataset.placeActivities.split(/\s+/);
      const powerOptions = card.dataset.power.split(/\s+/);
      const furnitureOptions = card.dataset.furniture.split(/\s+/);
      const searchableText =
        `${card.dataset.name} ${card.dataset.location} ${card.textContent}`.toLocaleLowerCase(
          "es",
        );
      const matchesQuery = !query || searchableText.includes(query);
      const matchesQuickFilters = activeFilters.every((filter) =>
        amenities.includes(filter),
      );
      const matchesActivity =
        !appliedFilters ||
        !appliedFilters.activity.length ||
        appliedFilters.activity.some((activity) =>
          activities.includes(activity),
        );
      const matchesNoise =
        !appliedFilters ||
        !appliedFilters.noise ||
        card.dataset.noise === appliedFilters.noise;
      const matchesPower =
        !appliedFilters ||
        !appliedFilters.power.length ||
        appliedFilters.power.some((power) => powerOptions.includes(power));
      const matchesFurniture =
        !appliedFilters ||
        !appliedFilters.furniture.length ||
        appliedFilters.furniture.some((furniture) =>
          furnitureOptions.includes(furniture),
        );
      const isVisible =
        matchesQuery &&
        matchesQuickFilters &&
        matchesActivity &&
        matchesNoise &&
        matchesPower &&
        matchesFurniture;

      card.hidden = !isVisible;
      visibleCount += Number(isVisible);
    });

    const sortAttribute = {
      distance: "distance",
      rating: "rating",
      noise: "noiseLevel",
      wifi: "wifi",
    }[sortSelect.value];
    placeCards
      .slice()
      .sort((first, second) => {
        const difference =
          Number(first.dataset[sortAttribute]) -
          Number(second.dataset[sortAttribute]);
        return sortSelect.value === "rating" ? -difference : difference;
      })
      .forEach((card) => placeGrid.append(card));

    filterCount.textContent = String(activeFilters.length);
    resultsCount.textContent = `${visibleCount} ${
      visibleCount === 1 ? "lugar encontrado" : "lugares encontrados"
    }`;
    emptyState.hidden = visibleCount > 0;
  };

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    updateResults();
  });

  searchInput.addEventListener("input", updateResults);

  clearSearchButton.addEventListener("click", () => {
    searchInput.value = "";
    updateResults();
    searchInput.focus();
  });

  sortSelect.addEventListener("change", updateResults);

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const isActive = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-pressed", String(!isActive));
      button.classList.toggle("filtro-rapido-activo", !isActive);
      updateResults();
    });
  });

  resultsScreen.querySelectorAll(".boton-guardar-lugar").forEach((button) => {
    const placeCard = button.closest("[data-result-card]");
    const placeName = placeCard.querySelector("h2").textContent;
    const isSaved = savedFavoritePlaceIds.has(placeCard.dataset.placeId);
    setFavoriteButtonState(button, isSaved, placeName);

    button.addEventListener("click", () => {
      const wasSaved = savedFavoritePlaceIds.has(placeCard.dataset.placeId);

      if (wasSaved) {
        savedFavoritePlaceIds.delete(placeCard.dataset.placeId);
      } else {
        savedFavoritePlaceIds.add(placeCard.dataset.placeId);
      }

      localStorage.setItem(
        favoritePlacesStorageKey,
        JSON.stringify(Array.from(savedFavoritePlaceIds)),
      );
      setFavoriteButtonState(button, !wasSaved, placeName);
    });
  });

  updateResults();
}

const favoritesScreen = document.querySelector(".pantalla-favoritos");

if (favoritesScreen) {
  const favoriteCards = Array.from(
    favoritesScreen.querySelectorAll("[data-favorite-place]"),
  );
  const favoriteCount = favoritesScreen.querySelector("#favorites-count");
  const emptyState = favoritesScreen.querySelector("#favorites-empty-state");
  const savedFavoritePlaceIds = new Set(getSavedFavoritePlaceIds());

  const updateFavorites = () => {
    let visibleCount = 0;

    favoriteCards.forEach((card) => {
      const isSaved = savedFavoritePlaceIds.has(card.dataset.placeId);
      const favoriteButton = card.querySelector("[data-remove-favorite]");
      const placeName = card.querySelector("h2").textContent;

      card.hidden = !isSaved;
      setFavoriteButtonState(favoriteButton, isSaved, placeName);
      visibleCount += Number(isSaved);
    });

    favoriteCount.textContent = `${visibleCount} ${
      visibleCount === 1 ? "lugar guardado" : "lugares guardados"
    }`;
    emptyState.hidden = visibleCount > 0;
  };

  favoriteCards.forEach((card) => {
    card.querySelector("[data-remove-favorite]").addEventListener("click", () => {
      savedFavoritePlaceIds.delete(card.dataset.placeId);
      localStorage.setItem(
        favoritePlacesStorageKey,
        JSON.stringify(Array.from(savedFavoritePlaceIds)),
      );
      updateFavorites();
    });
  });

  updateFavorites();
}

const profileScreen = document.querySelector(".pantalla-perfil");

if (profileScreen) {
  const profileForm = profileScreen.querySelector("#profile-form");
  const nameInput = profileScreen.querySelector("#profile-name");
  const universityInput = profileScreen.querySelector("#profile-university");
  const displayName = profileScreen.querySelector("#profile-display-name");
  const editButton = profileScreen.querySelector("#profile-edit-button");
  const feedback = profileScreen.querySelector("#profile-feedback");
  const preferenceInputs = Array.from(
    profileScreen.querySelectorAll("[data-profile-preference]"),
  );
  const modeInputs = Array.from(
    profileScreen.querySelectorAll('input[name="study-mode"]'),
  );
  const resetPreferencesButton = profileScreen.querySelector(
    "#profile-reset-preferences",
  );
  const availabilityAlertsInput = profileScreen.querySelector(
    "#profile-availability-alerts",
  );
  const defaultPreferences = {
    quiet: true,
    outlets: true,
    free: true,
    spacious: true,
    mode: "focus",
  };
  const storedProfile = JSON.parse(
    localStorage.getItem("nido-profile-identity") || "null",
  );
  const storedPreferences = JSON.parse(
    localStorage.getItem("nido-study-preferences") || "null",
  );

  if (storedProfile?.name) {
    nameInput.value = storedProfile.name;
    displayName.textContent = storedProfile.name;
  }

  if (
    storedProfile?.university &&
    Array.from(universityInput.options).some(
      (option) => option.value === storedProfile.university,
    )
  ) {
    universityInput.value = storedProfile.university;
  }

  preferenceInputs.forEach((input) => {
    const savedValue = storedPreferences?.[input.dataset.profilePreference];
    input.checked =
      typeof savedValue === "boolean"
        ? savedValue
        : defaultPreferences[input.dataset.profilePreference];
  });

  const selectedMode = modeInputs.find(
    (input) => input.value === storedPreferences?.mode,
  );
  if (selectedMode) {
    selectedMode.checked = true;
  }

  const updateStudyModeState = () => {
    modeInputs.forEach((input) => {
      input.closest(".opcion-modo-estudio").classList.toggle(
        "modo-estudio-seleccionado",
        input.checked,
      );
    });
  };

  updateStudyModeState();

  modeInputs.forEach((input) => {
    input.addEventListener("change", updateStudyModeState);
  });

  const storedAvailabilityAlerts = localStorage.getItem(
    "nido-profile-availability-alerts",
  );
  availabilityAlertsInput.checked = storedAvailabilityAlerts === "true";
  availabilityAlertsInput.addEventListener("change", () => {
    localStorage.setItem(
      "nido-profile-availability-alerts",
      String(availabilityAlertsInput.checked),
    );
    feedback.dataset.state = "success";
    feedback.textContent = availabilityAlertsInput.checked
      ? "Alertas de disponibilidad activadas."
      : "Alertas de disponibilidad desactivadas.";
    feedback.hidden = false;
  });

  editButton.addEventListener("click", () => {
    nameInput.focus();
    nameInput.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  profileForm.addEventListener("input", (event) => {
    event.target.removeAttribute("aria-invalid");
    feedback.hidden = true;
    delete feedback.dataset.state;
  });

  profileForm.addEventListener("change", (event) => {
    if (event.target === availabilityAlertsInput) {
      return;
    }

    event.target.removeAttribute("aria-invalid");
    feedback.hidden = true;
    delete feedback.dataset.state;
  });

  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    const isNameInvalid = name.length < 3;
    const isUniversityInvalid = !universityInput.value;
    nameInput.setAttribute("aria-invalid", String(isNameInvalid));
    universityInput.setAttribute(
      "aria-invalid",
      String(isUniversityInvalid),
    );

    if (isNameInvalid || isUniversityInvalid) {
      feedback.dataset.state = "error";
      feedback.textContent = isNameInvalid
        ? "Ingresá tu nombre y apellido (al menos 3 caracteres)."
        : "Seleccioná tu universidad y sede principal.";
      feedback.hidden = false;
      (isNameInvalid ? nameInput : universityInput).focus();
      return;
    }

    const preferences = Object.fromEntries(
      preferenceInputs.map((input) => [
        input.dataset.profilePreference,
        input.checked,
      ]),
    );
    preferences.mode =
      modeInputs.find((input) => input.checked)?.value ||
      defaultPreferences.mode;

    localStorage.setItem(
      "nido-profile-identity",
      JSON.stringify({ name, university: universityInput.value }),
    );
    localStorage.setItem(
      "nido-study-preferences",
      JSON.stringify(preferences),
    );
    localStorage.setItem(
      "nido-profile-availability-alerts",
      String(availabilityAlertsInput.checked),
    );
    displayName.textContent = name;
    feedback.dataset.state = "success";
    feedback.textContent = "Cambios guardados en este dispositivo.";
    feedback.hidden = false;
  });

  resetPreferencesButton.addEventListener("click", () => {
    preferenceInputs.forEach((input) => {
      input.checked = defaultPreferences[input.dataset.profilePreference];
    });
    modeInputs.forEach((input) => {
      input.checked = input.value === defaultPreferences.mode;
    });
    updateStudyModeState();
    localStorage.setItem(
      "nido-study-preferences",
      JSON.stringify(defaultPreferences),
    );
    feedback.dataset.state = "success";
    feedback.textContent = "Preferencias de estudio restablecidas.";
    feedback.hidden = false;
  });
}

const socialScreen = document.querySelector(".pantalla-mensajes");

if (socialScreen) {
  const searchForm = socialScreen.querySelector("#social-search-form");
  const searchInput = socialScreen.querySelector("#social-search-input");
  const filterTabs = Array.from(
    socialScreen.querySelectorAll("[data-conversation-filter]"),
  );
  const conversations = Array.from(
    socialScreen.querySelectorAll("[data-conversation]"),
  );
  const emptyState = socialScreen.querySelector("#social-empty-state");
  const resultsStatus = socialScreen.querySelector("#social-results-status");
  const markReadButton = socialScreen.querySelector("#social-mark-read");
  const dialog = document.querySelector("#social-new-chat-dialog");
  const newChatButton = socialScreen.querySelector("#social-new-chat");
  const closeDialogButton = document.querySelector("#social-dialog-close");
  const newChatForm = document.querySelector("#social-new-chat-form");
  const recipientInput = document.querySelector("#social-recipient");
  const messageInput = document.querySelector("#social-message");
  const dialogFeedback = document.querySelector("#social-dialog-feedback");
  let activeFilter = "all";

  const updateConversations = () => {
    const query = searchInput.value.trim().toLocaleLowerCase("es");
    let visibleCount = 0;

    conversations.forEach((conversation) => {
      const matchesFilter =
        activeFilter === "all" ||
        conversation.dataset.conversationType === activeFilter;
      const searchableText = `${conversation.dataset.conversationName} ${conversation.textContent}`.toLocaleLowerCase(
        "es",
      );
      const matchesQuery = !query || searchableText.includes(query);
      const isVisible = matchesFilter && matchesQuery;

      conversation.hidden = !isVisible;
      visibleCount += Number(isVisible);
    });

    emptyState.hidden = visibleCount > 0;
    resultsStatus.textContent = `${visibleCount} ${
      visibleCount === 1 ? "conversación encontrada" : "conversaciones encontradas"
    }`;
  };

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    updateConversations();
  });

  searchInput.addEventListener("input", updateConversations);

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.conversationFilter;
      filterTabs.forEach((filterTab) => {
        const isActive = filterTab === tab;
        filterTab.classList.toggle("filtro-conversacion-activo", isActive);
        filterTab.setAttribute("aria-pressed", String(isActive));
      });
      updateConversations();
    });
  });

  markReadButton.addEventListener("click", () => {
    socialScreen.querySelectorAll("[data-unread-badge]").forEach((badge) => {
      badge.remove();
    });
    socialScreen.querySelectorAll(".tarjeta-conversacion.conversacion-no-leida").forEach((card) => {
      card.classList.remove("conversacion-no-leida");
    });
    resultsStatus.textContent = "Todas las conversaciones están marcadas como leídas.";
  });

  const openNewChat = (recipient = "") => {
    recipientInput.value = recipient;
    recipientInput.removeAttribute("aria-invalid");
    messageInput.removeAttribute("aria-invalid");
    dialogFeedback.hidden = true;
    dialogFeedback.textContent = "";
    dialog.showModal();
    (recipient ? messageInput : recipientInput).focus();
  };

  newChatButton.addEventListener("click", () => openNewChat());
  closeDialogButton.addEventListener("click", () => dialog.close());

  socialScreen.querySelectorAll("[data-online-name]").forEach((person) => {
    person.addEventListener("click", () => {
      openNewChat(person.dataset.onlineName);
    });
  });

  newChatForm.addEventListener("input", (event) => {
    event.target.removeAttribute("aria-invalid");
    dialogFeedback.hidden = true;
    dialogFeedback.textContent = "";
  });

  newChatForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const recipient = recipientInput.value.trim();
    const message = messageInput.value.trim();
    const invalidRecipient = recipient.length < 2;
    const invalidMessage = message.length < 2;

    recipientInput.setAttribute("aria-invalid", String(invalidRecipient));
    messageInput.setAttribute("aria-invalid", String(invalidMessage));

    if (invalidRecipient || invalidMessage) {
      dialogFeedback.textContent = invalidRecipient
        ? "Ingresá el nombre de un estudiante (al menos 2 caracteres)."
        : "Escribí un mensaje de al menos 2 caracteres.";
      dialogFeedback.hidden = false;
      (invalidRecipient ? recipientInput : messageInput).focus();
      return;
    }

    const conversation = document.createElement("article");
    conversation.className = "col-12 col-md-6 columna-conversacion";
    conversation.dataset.conversation = "";
    conversation.dataset.conversationType = "direct";
    conversation.dataset.conversationName = recipient;

    const card = document.createElement("a");
    const conversationParams = new URLSearchParams({
      name: recipient,
      initial: message,
    });
    card.className = "tarjeta-conversacion";
    card.href = `Conversacion.html?${conversationParams.toString()}`;

    const avatar = document.createElement("span");
    avatar.className = "avatar-conversacion avatar-conversacion--nuevo";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = recipient
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toLocaleUpperCase("es"))
      .join("");

    const content = document.createElement("div");
    content.className = "contenido-tarjeta-conversacion";

    const topline = document.createElement("div");
    topline.className = "encabezado-tarjeta-conversacion";
    const name = document.createElement("h3");
    name.textContent = recipient;
    const time = document.createElement("time");
    time.textContent = "Ahora";
    topline.append(name, time);

    const preview = document.createElement("p");
    preview.className = "vista-previa-mensaje";
    preview.textContent = message;
    content.append(topline, preview);
    card.append(avatar, content);
    conversation.append(card);

    socialScreen.querySelector("#social-conversation-grid").prepend(conversation);
    conversations.unshift(conversation);
    searchInput.value = "";
    activeFilter = "all";
    filterTabs.forEach((tab) => {
      const isActive = tab.dataset.conversationFilter === "all";
      tab.classList.toggle("filtro-conversacion-activo", isActive);
      tab.setAttribute("aria-pressed", String(isActive));
    });
    updateConversations();
    resultsStatus.textContent = `Se inició una conversación con ${recipient}.`;
    dialog.close();
    newChatForm.reset();
  });

  updateConversations();
}

const conversationScreen = document.querySelector(".pantalla-conversacion");

if (conversationScreen) {
  const conversations = {
    "group-algebra-fiuba": {
      type: "group",
      title: "Grupo Álgebra II - FIUBA",
      subtitle: "12 integrantes · 4 en línea",
      place: "Biblioteca Central · Zona silenciosa",
      placeNote: "Punto de encuentro compartido",
      messages: [
        { author: "Sofía", time: "14:10", text: "¿Qué ejercicio hacemos primero?" },
        { author: "Vos", time: "14:12", text: "Podemos empezar por la guía 3.", own: true },
        { author: "Mateo", time: "14:18", text: "Ya estoy llegando, ¿guardan lugar?" },
        { author: "Sofía", time: "14:22", text: "¿Nos vemos en la mesa del fondo?" },
      ],
    },
    "lucas-benitez": {
      type: "direct",
      title: "Lucas Benítez",
      subtitle: "Medicina · Facultad de Medicina",
      place: "Café Universitario",
      placeNote: "Encuentro coordinado",
      avatarImage:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80",
      messages: [
        { author: "Vos", time: "12:02", text: "¿Llevás la zapatilla para compartir enchufes?", own: true },
        { author: "Lucas", time: "12:05", text: "Dale, llevo la zapatilla con enchufes." },
      ],
    },
    "camila-rossi": {
      type: "direct",
      title: "Camila Rossi",
      subtitle: "Diseño · FADU",
      place: "Cowork Campus · Mesa 4",
      placeNote: "Reserva para 4 personas",
      avatarImage:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&h=120&q=80",
      messages: [
        { author: "Vos", time: "11:38", text: "¿Te sirve la mesa de Cowork Campus para estudiar?", own: true },
        { author: "Camila", time: "11:42", text: "Genial, ya reservé la mesa para 4." },
      ],
    },
  };
  const params = new URLSearchParams(window.location.search);
  const selectedConversation = conversations[params.get("conversation")];
  const customName = params.get("name");
  const initialMessage = params.get("initial");
  const conversation = selectedConversation || (customName
    ? {
        type: "direct",
        title: customName,
        subtitle: "Estudiante de NIDO",
        messages: initialMessage
          ? [{ author: "Vos", time: "Ahora", text: initialMessage, own: true }]
          : [],
      }
    : null);
  const title = conversationScreen.querySelector("#conversation-title");
  const subtitle = conversationScreen.querySelector("#conversation-subtitle");
  const avatar = conversationScreen.querySelector("#conversation-avatar");
  const avatarText = conversationScreen.querySelector("#conversation-avatar-text");
  const avatarLabel = conversationScreen.querySelector("#conversation-avatar-label");
  const avatarImage = conversationScreen.querySelector("#conversation-avatar-image");
  const place = conversationScreen.querySelector("#conversation-place");
  const placeName = conversationScreen.querySelector("#conversation-place-name");
  const placeNote = conversationScreen.querySelector("#conversation-place-note");
  const messageList = conversationScreen.querySelector("#conversation-message-list");
  const emptyState = conversationScreen.querySelector("#conversation-empty-state");
  const notFound = conversationScreen.querySelector("#conversation-not-found");
  const status = conversationScreen.querySelector("#conversation-status");
  const form = conversationScreen.querySelector("#conversation-form");
  const messageInput = conversationScreen.querySelector("#conversation-message");
  const feedback = conversationScreen.querySelector("#conversation-feedback");

  const addMessage = ({ author, time, text, own = false }) => {
    const item = document.createElement("li");
    item.className = `mensaje-conversacion${own ? " mensaje-propio" : ""}`;

    const meta = document.createElement("div");
    meta.className = "metadatos-mensaje";
    const sender = document.createElement("strong");
    sender.textContent = author;
    const messageTime = document.createElement("time");
    messageTime.textContent = time;
    meta.append(sender, messageTime);

    const bubble = document.createElement("p");
    bubble.className = "burbuja-mensaje";
    bubble.textContent = text;
    item.append(meta, bubble);
    messageList.append(item);
  };

  if (!conversation) {
    title.textContent = "Conversación no encontrada";
    document.title = "Conversación no encontrada | NIDO";
    notFound.hidden = false;
    form.hidden = true;
  } else {
    title.textContent = conversation.title;
    subtitle.textContent = conversation.subtitle;
    document.title = `${conversation.title} | NIDO`;
    avatar.className = `avatar-conversacion avatar-conversacion--${
      conversation.type === "group" ? "grupo" : conversation.avatarImage ? "persona" : "nuevo"
    }`;

    if (conversation.avatarImage) {
      avatarImage.src = conversation.avatarImage;
      avatarImage.hidden = false;
      avatarText.hidden = true;
      avatarLabel.hidden = true;
    } else if (conversation.type === "group") {
      avatarText.textContent = "Σ";
      avatarLabel.textContent = "FIUBA";
    } else {
      avatarText.textContent = conversation.title
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toLocaleUpperCase("es"))
        .join("");
      avatarLabel.hidden = true;
    }

    if (conversation.place) {
      placeName.textContent = conversation.place;
      placeNote.textContent = conversation.placeNote;
      place.hidden = false;
    }

    conversation.messages.forEach(addMessage);
    emptyState.hidden = conversation.messages.length > 0;
    messageList.scrollTop = messageList.scrollHeight;

    form.addEventListener("input", () => {
      messageInput.removeAttribute("aria-invalid");
      feedback.hidden = true;
      feedback.textContent = "";
      messageInput.style.height = "auto";
      messageInput.style.height = `${Math.min(messageInput.scrollHeight, 100)}px`;
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = messageInput.value.trim();

      if (!text || text.length > 500) {
        messageInput.setAttribute("aria-invalid", "true");
        feedback.textContent = text
          ? "El mensaje no puede superar los 500 caracteres."
          : "Escribí un mensaje antes de enviarlo.";
        feedback.hidden = false;
        messageInput.focus();
        return;
      }

      messageInput.removeAttribute("aria-invalid");
      addMessage({
        author: "Vos",
        time: new Intl.DateTimeFormat("es-AR", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date()),
        text,
        own: true,
      });
      emptyState.hidden = true;
      messageList.scrollTop = messageList.scrollHeight;
      messageInput.value = "";
      messageInput.style.height = "auto";
      status.textContent = "Mensaje agregado a la conversación.";
    });
  }
}