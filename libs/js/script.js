/// <reference path="./jquery.js" />

const animatePortfolioDeg = (children, conicAngle = 40) => {
  if (conicAngle >= 204) {
    children.each(function () {
      $(this).removeClass("conic-bg");
    });

    return;
  }

  children.each(function () {
    $(this).css("--deg-portfolio", `${conicAngle}deg`);
  });

  requestAnimationFrame(() => animatePortfolioDeg(children, conicAngle + 4));
};

$(function () {
  let $preloader = $("#preloader");
  if ($preloader.length) {
    $preloader.delay(1000).fadeOut("slow", () => $preloader.remove());
  }

  const occupations = [
    "Javascript Developer",
    "PHP Developer",
    "Frontend Developer",
  ];
  const $occupation = $("#occupation");

  if ($occupation.length) {
    let occupationIndex = occupations.indexOf($occupation.text().trim());
    if (occupationIndex === -1) occupationIndex = 0;

    $occupation.addClass("animate-typing");
    $occupation.on("animationiteration", (e) => {
      if (e.originalEvent.animationName !== "typing") return;

      occupationIndex = (occupationIndex + 1) % occupations.length;
      $occupation.text(occupations[occupationIndex]);
    });
  }

  const handleIntersection = (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && $(entry.target).hasClass("observed")) {
        $(entry.target).attr("aria-disabled", "false");

        if ($(entry.target).hasClass("observed-portfolio")) {
          const children = $(entry.target).find(".conic-bg");

          setTimeout(() => animatePortfolioDeg(children), 500);
        }
      }
    });
  };

  const observer = new IntersectionObserver(handleIntersection, {
    root: null,
    threshold: 0.5,
  });

  $(".observed").each(function () {
    observer.observe(this);
  });
});

$(".nav-bt").on("click", function (e) {
  e.preventDefault();

  const href = $(this).attr("href") || "";
  const targetSelector = href.startsWith("#") ? href : `#${href}`;
  const targetElement = document.querySelector(targetSelector);

  if (!targetElement) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  targetElement.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "start",
  });
});

$("#nav-toggle").on("change", function () {
  if ($(this).prop("checked")) {
    $("#nav").attr("aria-expanded", "true");
  } else {
    $("#nav").attr("aria-expanded", "false");
  }
});

let angle = 0;
let targetAngles = [
  { class: "js-skill", angle: 298 },
  { class: "jquery-skill", angle: 309 },
  { class: "ts-skill", angle: 324 },
  { class: "react-skill", angle: 342 },
  { class: "redux-skill", angle: 359 },
  { class: "node-skill", angle: 14 },
  { class: "php-skill", angle: 25 },
  { class: "express-skill", angle: 278 },
  { class: "nextjs-skill", angle: 45 },
  { class: "tailwind-skill", angle: 255 },
  { class: "bootstrap-skill", angle: 70 },
  { class: "mysql-skill", angle: 225 },
  { class: "mongo-skill", angle: 97 },
  { class: "docker-skill", angle: 205 },
  { class: "nginx-skill", angle: 118 },
  { class: "jest-skill", angle: 194 },
  { class: "router-skill", angle: 179 },
  { class: "git-skill", angle: 162 },
  { class: "npm-skill", angle: 144 },
  { class: "framer-skill", angle: 129 },
];
let hovered = false;
let targetAngle = null;
let activeSkill = null;
let spotlightTween = null;
const SPOTLIGHT_TWEEN_MS = 780;
const SPOTLIGHT_IDLE_SPEED = 0.55;

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const normalizeAngle = (value) => ((value % 360) + 360) % 360;

const startSpotlightTween = (to) => {
  const current = normalizeAngle(angle);
  const delta = ((to - current) % 360 + 540) % 360 - 180;
  spotlightTween = { from: current, to: current + delta, start: null };
};

const setHoveredSkill = ($skill) => {
  const match = targetAngles.find((angle) => $skill.hasClass(angle.class));
  if (!match) return;

  hovered = true;
  targetAngle = match.angle;

  $(".skills-square").css("--spotlight-color", `#e1faff94`);
  $(".skills-square").css("--coverage-one", `5%`);
  $(".skills-square").css("--coverage-two", `10%`);

  const nextTween = normalizeAngle(match.angle);
  startSpotlightTween(nextTween);

  $(".skill").each(function () {
    $(this).attr(
      "aria-disabled",
      $(this).hasClass(match.class) ? "false" : "true",
    );
  });
};

const clearHoveredSkill = () => {
  hovered = false;
  targetAngle = null;
  spotlightTween = null;

  $(".skills-square").css("--spotlight-color", `#19879cb3`);
  $(".skills-square").css("--coverage-one", `7%`);
  $(".skills-square").css("--coverage-two", `15%`);

  $(".skill").each(function () {
    $(this).attr("aria-disabled", "false");
  });
};

$(".skills-list").on("mousemove", function (e) {
  const $skills = $(this).find(".skill");
  if (!$skills.length) return;

  let $closest = null;
  let closestDistance = Infinity;
  const pointerX = e.clientX;
  const pointerY = e.clientY;

  $skills.each(function () {
    const rect = this.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distance =
      (pointerX - centerX) ** 2 + (pointerY - centerY) ** 2;

    if (distance < closestDistance) {
      closestDistance = distance;
      $closest = $(this);
    }
  });

  if ($closest && $closest[0] !== activeSkill) {
    activeSkill = $closest[0];
    setHoveredSkill($closest);
  }
});

$(".skills-list").on("mouseleave", function () {
  activeSkill = null;
  clearHoveredSkill();
});

const animateSkillSquare = (now = performance.now()) => {
  if (spotlightTween) {
    if (spotlightTween.start === null) {
      spotlightTween.start = now;
    }

    const progress = Math.min(
      (now - spotlightTween.start) / SPOTLIGHT_TWEEN_MS,
      1,
    );
    const eased = easeInOutCubic(progress);
    angle =
      spotlightTween.from +
      (spotlightTween.to - spotlightTween.from) * eased;

    if (progress >= 1) {
      angle = normalizeAngle(spotlightTween.to);
      spotlightTween = null;
    }
  } else if (!hovered || targetAngle === null) {
    angle = normalizeAngle(angle + SPOTLIGHT_IDLE_SPEED);
  }

  $(".skills-square").css("--conic-deg", `${angle}deg`);
  requestAnimationFrame(animateSkillSquare);
};

requestAnimationFrame(animateSkillSquare);

let index = 0;

function updateSlider(sliderTrack) {
  const images = sliderTrack.find("img:visible");
  if (!images.length) return;

  const targetIndex = Math.max(0, Math.min(index, images.length - 1));
  const firstImage = images.eq(0)[0];
  const targetImage = images.eq(targetIndex)[0];
  const offset = targetImage.offsetLeft - firstImage.offsetLeft;

  sliderTrack.css("transform", `translateX(${-offset}px)`);
}

$(".map-switch-1, .map-switch-2").on("keydown", function (e) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    $(this).trigger("click");
  }
});

$(".map-switch-1").on("click", function () {
  $(this).attr("aria-pressed", "true");
  $(".map-switch-2").attr("aria-pressed", "false");
  $(this).closest(".group").attr("aria-disabled", "true");
  $(this).closest(".controller-div").attr("aria-expanded", "false");
  $("#map-overview").attr("aria-expanded", "false");

  index = 0;

  $(".slider-track").each(function () {
    const sliderTrack = $(this);

    sliderTrack.css("transform", `translateX(0px)`);
  });
});

$(".map-switch-2").on("click", function () {
  $(this).attr("aria-pressed", "true");
  $(".map-switch-1").attr("aria-pressed", "false");
  $(this).closest(".group").attr("aria-disabled", "false");
  $(this).closest(".controller-div").attr("aria-expanded", "true");
  $("#map-overview").attr("aria-expanded", "true");

  index = 0;

  $(".slider-track").each(function () {
    const sliderTrack = $(this);

    sliderTrack.css("transform", `translateX(0px)`);
  });
});

const toggleMapOverview = () => {
  const isOverviewExpanded =
    $("#map-overview").attr("aria-expanded") === "true";

  $("#map-overview").attr(
    "aria-expanded",
    isOverviewExpanded ? "false" : "true",
  );

  $("#overview-switch").attr(
    "aria-expanded",
    isOverviewExpanded ? "false" : "true",
  );

  $(".map-switch-1")
    .closest(".group")
    .attr("aria-disabled", isOverviewExpanded ? "true" : "false");

  $(".map-switch-1")
    .closest(".controller-div")
    .attr("aria-expanded", isOverviewExpanded ? "false" : "true");

  index = 0;

  $(".slider-track").each(function () {
    $(this).css("transform", `translateX(0px)`);
  });
};

$("#overview-switch").on("click", toggleMapOverview);
$("#overview-switch").on("keydown", function (e) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggleMapOverview();
  }
});

$(".next-photo").on("click", function () {
  let sliderTrack = $(this)
    .closest(".slider-container")
    .find(".slider-track:visible");
  const visibleImages = sliderTrack.find("img:visible");

  if (index < visibleImages.length - 1) {
    index++;
    updateSlider(sliderTrack);
  }
});

$(".prev-photo").on("click", function () {
  let sliderTrack = $(this)
    .closest(".slider-container")
    .find(".slider-track:visible");

  if (index > 0) {
    index--;
    updateSlider(sliderTrack);
  }
});

$(window).on("resize", function () {
  $(".slider-track").each(function () {
    const sliderTrack = $(this);
    const images = sliderTrack.find("img:visible");
    if (!images.length) return;

    index = Math.min(index, images.length - 1);
    updateSlider(sliderTrack);
  });
});

$(".prev-photo").on("mouseenter", function () {
  $(this).closest("div").css("--left-grad", "rgba(65,65,65,.5)");
});
$(".prev-photo").on("mouseleave", function () {
  $(this).closest("div").css("--left-grad", "rgba(0,0,0,.5)");
});

$(".next-photo").on("mouseenter", function () {
  $(this).closest("div").css("--right-grad", "rgba(65,65,65,.5)");
});

$(".next-photo").on("mouseleave", function () {
  $(this).closest("div").css("--right-grad", "rgba(0,0,0,.5)");
});

let contactSending = false;
let errorTimer;

const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

$("#contact-button").on("click", async function (e) {
  e.preventDefault();

  if (contactSending) return;

  contactSending = true;
  clearTimeout(errorTimer);

  $("#contact-button").attr("aria-disabled", "false");
  $("#contact-button").attr("aria-busy", "true");
  $("#contact-error").attr("aria-disabled", "true");
  $("#name-error").closest("div").attr("aria-disabled", "true");
  $("#email-error").closest("div").attr("aria-disabled", "true");
  $("#message-error").closest("div").attr("aria-disabled", "true");
  $("#general-error").closest("div").attr("aria-disabled", "true");

  $("#name-error").text("");
  $("#email-error").text("");
  $("#message-error").text("");
  $("#general-error").text("");
  $("#contact-status").text("");
  $("#name-input, #email-input, #message-input").attr(
    "aria-invalid",
    "false",
  );

  const name = $("#name-input").val().trim();
  const email = $("#email-input").val().trim();
  const message = $("#message-input").val().trim();

  if (!isValidEmail(email) && email.length) {
    $("#email-error").text("Not valid email");
    $("#email-error").closest("div").attr("aria-disabled", "false");
    $("#email-input").attr("aria-invalid", "true");
  }

  if (!name.length) {
    $("#name-error").text("Name field is empty");
    $("#name-error").closest("div").attr("aria-disabled", "false");
    $("#name-input").attr("aria-invalid", "true");
  }

  if (!email.length) {
    $("#email-error").text("Email field is empty");
    $("#email-error").closest("div").attr("aria-disabled", "false");
    $("#email-input").attr("aria-invalid", "true");
  }

  if (!message.length) {
    $("#message-error").text("Message field is empty");
    $("#message-error").closest("div").attr("aria-disabled", "false");
    $("#message-input").attr("aria-invalid", "true");
  }

  if (!isValidEmail(email) || !email.length || !message.length) {
    $("#contact-error").attr("aria-disabled", "false");
    $("#contact-status").text("Please check the highlighted form fields.");

    errorTimer = setTimeout(
      () => $("#contact-error").attr("aria-disabled", "true"),
      4000,
    );

    $("#contact-button").attr("aria-busy", "false");
    contactSending = false;
    return;
  }

  $("#contact-status").text("Sending your message.");

  try {
    const { data } = await $.ajax({
      url: "/api/mailer",
      method: "POST",
      dataType: "json",
      contentType: "application/json",

      data: JSON.stringify({ name, email, message }),
    });

    $("#contact-button").attr("aria-busy", "false");

    if (data === "success") {
      $("#contact-button").attr("aria-disabled", "true");
      $("#contact-status").text("Message sent successfully.");
      $("#message-input").val("");

      setTimeout(
        () => $("#contact-button").attr("aria-disabled", "false"),
        1500,
      );
    }
  } catch (err) {
    $("#contact-button").attr("aria-busy", "false");

    errorTimer = setTimeout(
      () => $("#contact-error").attr("aria-disabled", "true"),
      4000,
    );

    const error = err.responseJSON
      ? err.responseJSON.error
      : "Server error please try again";

    $("#contact-error").attr("aria-disabled", "false");
    $("#general-error").text(error);
    $("#general-error").closest("div").attr("aria-disabled", "false");
    $("#contact-status").text(
      "There was a problem sending your message. Please try again.",
    );
  } finally {
    contactSending = false;
  }
});

// Scroll-driven home hero transition
(() => {
  const home = document.getElementById("home");
  const content = document.querySelector(".home-scroll-content");
  const blackout = document.querySelector(".home-blackout");

  if (!home || !content || !blackout) return;

  const clamp = (value, min = 0, max = 1) =>
    Math.min(max, Math.max(min, value));
  const easeIn = (t) => t * t;
  const smoothstep = (t) => t * t * (3 - 2 * t);

  content.style.willChange = "transform, opacity";
  blackout.style.willChange = "opacity";

  let ticking = false;

  const update = () => {
    const rect = home.getBoundingClientRect();
    const height = rect.height || window.innerHeight || 1;
    const progress = clamp(-rect.top / height);

    const exitProgress = clamp((progress - 0.35) / 0.2);
    const easedExit = easeIn(exitProgress);
    const translateX = Math.min(window.innerWidth * 0.3, 300) * easedExit;
    const fadeProgress = clamp(exitProgress / 0.95);
    const fadeOut = 1 - Math.pow(1 - fadeProgress, 2);

    content.style.opacity = (1 - fadeOut).toFixed(3);
    content.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0)`;
    content.style.pointerEvents = fadeProgress >= 1 ? "none" : "";

    const blackoutProgress = clamp((progress - 0.2) / 0.3);
    blackout.style.opacity = smoothstep(blackoutProgress).toFixed(3);

    ticking = false;
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  update();
})();
