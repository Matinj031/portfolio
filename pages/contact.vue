<template>
  <main class="relative min-h-screen overflow-hidden bg-background">
    <!-- Three.js Canvas (client-only) -->
    <ClientOnly>
      <div ref="canvasContainer" class="absolute inset-0"></div>
    </ClientOnly>


    <!-- Gradient Overlay -->
    <div
      class="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-blue-900/20 pointer-events-none">
    </div>

    <!-- Content -->
    <div class="relative z-10 min-h-screen flex items-center justify-center px-4 py-20">
      <div class="w-full max-w-7xl">
        <!-- Title -->
        <Motion :initial="isMounted ? { opacity: 0, y: 50 } : false" :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 1 }" class="text-center mb-20">

          <div
            class="inline-block my-4 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 backdrop-blur-xl ">
            <span class="text-purple-600 dark:text-purple-300 text-sm font-semibold">{{ $t("contact.badge") }}</span>
          </div>
          <h1
            class="text-6xl md:text-8xl font-black mb-6 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
            {{ $t("contact.title") }}
          </h1>
          <p class="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            {{ $t("contact.subtitle") }}
          </p>
        </Motion>

        <div class="grid lg:grid-cols-12 gap-8 lg:gap-12 mt-16">
          <!-- Contact Cards -->
          <div class="lg:col-span-5 min-w-0 space-y-6">
            <Motion v-for="(contact, index) in contacts" :key="contact.key"
              :initial="isMounted ? { opacity: 0, x: isRtl ? 100 : -100 } : false" :animate="{ opacity: 1, x: 0 }"
              :transition="{ duration: 0.8, delay: 0.2 + index * 0.1 }">

              <!-- The whole card is the link; its accessible name is the visible label + value. -->
              <a :href="contact.href" :target="contact.external ? '_blank' : undefined"
                :rel="contact.external ? 'noopener noreferrer' : undefined"
                class="contact-card group block relative rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                <div aria-hidden="true"
                  class="absolute -inset-0.5 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 rounded-3xl"
                  :style="{ background: contact.gradient }"></div>
                <div class="relative p-5 sm:p-8 rounded-3xl bg-card/90 border border-border backdrop-blur-2xl overflow-hidden">
                  <div aria-hidden="true"
                    class="absolute top-0 end-0 w-40 h-40 opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-3xl rounded-full"
                    :style="{ background: contact.gradient }"></div>
                  <div class="relative flex items-center gap-4 sm:gap-5">
                    <div aria-hidden="true"
                      class="icon-container shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500"
                      :style="{ background: contact.iconBg }">
                      <div v-html="contact.icon" class="icon-svg"></div>
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">
                        {{ contact.label }}
                      </p>
                      <p class="text-base sm:text-lg font-bold text-foreground wrap-anywhere">
                        <bdi dir="ltr">{{ contact.value }}</bdi>
                      </p>
                    </div>

                    <!-- Decorative "go" arrow, mirrored in RTL -->
                    <svg aria-hidden="true"
                      class="hidden sm:block w-5 h-5 shrink-0 text-muted-foreground transition-transform duration-300 rtl:-scale-x-100 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                      fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14m-6-6 6 6-6 6" />
                    </svg>
                  </div>
                </div>
              </a>
            </Motion>
          </div>

          <!-- Form -->
          <Motion :initial="isMounted ? { opacity: 0, x: isRtl ? -100 : 100 } : false" :animate="{ opacity: 1, x: 0 }"
            :transition="{ duration: 1, delay: 0.6 }" class="lg:col-span-7 min-w-0">

            <div class="relative">
              <div
                class="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-3xl blur-2xl opacity-20">
              </div>
              <form @submit.prevent="handleSubmit"
                class="relative p-10 rounded-3xl bg-card/95 border border-border backdrop-blur-2xl">
                <div class="mb-10">
                  <div class="flex items-center gap-4 mb-4">
                    <div class="w-1.5 h-12 bg-gradient-to-b from-purple-500 via-pink-500 to-blue-500 rounded-full">
                    </div>
                    <h2 class="text-4xl font-black text-foreground">{{ $t("contact.formTitle") }}</h2>
                  </div>
                  <p class="text-muted-foreground text-sm ms-8">
                    {{ $t("contact.formHelp") }}
                  </p>
                </div>

                <!-- Netlify Forms honeypot: bots fill it, people never see or reach it -->
                <p class="honeypot" aria-hidden="true">
                  <label>
                    Leave this field empty
                    <input v-model="botField" type="text" name="bot-field" tabindex="-1" autocomplete="off" />
                  </label>
                </p>

                <div class="space-y-6">
                  <div class="grid md:grid-cols-2 gap-6">
                    <div>
                      <label class="form-label">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        {{ $t("contact.labels.name") }}
                      </label>
                      <input v-model="form.name" type="text" required class="form-input"
                        :class="{ 'border-red-500 focus:border-red-500': fieldErrors.name }"
                        :placeholder="$t('contact.placeholders.name')" />
                      <p v-if="fieldErrors.name" class="error-message">{{ fieldErrors.name }}</p>
                    </div>
                    <div>
                      <label class="form-label">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        {{ $t("contact.labels.email") }}
                      </label>
                      <input v-model="form.email" type="email" required class="form-input"
                        :class="{ 'border-red-500 focus:border-red-500': fieldErrors.email }"
                        :placeholder="$t('contact.placeholders.email')" />
                      <p v-if="fieldErrors.email" class="error-message">{{ fieldErrors.email }}</p>
                    </div>
                  </div>

                  <div>
                    <label class="form-label">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                      </svg>
                      {{ $t("contact.labels.subject") }}
                    </label>
                    <input v-model="form.subject" type="text" required class="form-input"
                      :class="{ 'border-red-500 focus:border-red-500': fieldErrors.subject }"
                      :placeholder="$t('contact.placeholders.subject')" />
                    <p v-if="fieldErrors.subject" class="error-message">{{ fieldErrors.subject }}</p>
                  </div>

                  <div>
                    <label class="form-label">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      {{ $t("contact.labels.message") }}
                    </label>
                    <textarea v-model="form.message" required rows="6" class="form-input"
                      :class="{ 'border-red-500 focus:border-red-500': fieldErrors.message }"
                      :placeholder="$t('contact.placeholders.message')"></textarea>
                    <p v-if="fieldErrors.message" class="error-message">{{ fieldErrors.message }}</p>
                  </div>

                  <InteractiveHoverButton type="submit" :disabled="isSubmitting"
                    :text="isSubmitting ? $t('common.sending') : $t('common.sendMessage')" class="w-full" />

                  <div v-if="showSuccess" role="status"
                    class="p-6 rounded-2xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/50">
                    <div class="flex items-center gap-4">
                      <div class="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-content-center">
                        <svg class="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <h4 class="text-green-600 dark:text-green-300 font-bold">{{ $t("contact.successTitle") }}</h4>
                        <p class="text-green-700 dark:text-green-400/80 text-sm">
                          {{ $t("contact.successText") }}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div v-if="showError" role="alert"
                    class="p-6 rounded-2xl bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/50">
                    <div class="flex items-center gap-4">
                      <div class="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-content-center">
                        <svg class="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <h4 class="text-red-600 dark:text-red-300 font-bold">{{ $t("contact.errorTitle") }}</h4>
                        <p class="text-red-700 dark:text-red-400/80 text-sm">
                          {{ errorMessage }}
                        </p>
                      </div>
                    </div>

                    <!-- Delivery failed: put the direct-email route front and centre -->
                    <div v-if="sendFailed" class="mt-4 pt-4 border-t border-red-500/30">
                      <p class="text-sm text-foreground mb-3">{{ $t("contact.fallback.errorPrompt") }}</p>
                      <div class="flex flex-wrap items-center gap-3">
                        <a :href="`mailto:${CONTACT_EMAIL}`"
                          class="text-lg font-bold text-foreground underline underline-offset-4 break-all">
                          <bdi dir="ltr">{{ CONTACT_EMAIL }}</bdi>
                        </a>
                        <button type="button" class="copy-button" @click="copyEmail">
                          {{ $t("contact.fallback.copy") }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>

              <!-- Permanent fallback: email works even if form delivery doesn't -->
              <div class="relative mt-6 p-6 rounded-3xl bg-card/95 border border-border">
                <p class="text-sm text-muted-foreground mb-3">{{ $t("contact.fallback.prompt") }}</p>
                <div class="flex flex-wrap items-center gap-3">
                  <a :href="`mailto:${CONTACT_EMAIL}`"
                    class="font-bold text-foreground underline underline-offset-4 break-all">
                    <bdi dir="ltr">{{ CONTACT_EMAIL }}</bdi>
                  </a>
                  <button type="button" class="copy-button" @click="copyEmail">
                    {{ $t("contact.fallback.copy") }}
                  </button>
                  <span class="text-sm text-muted-foreground" aria-live="polite">{{ copyStatus }}</span>
                </div>
              </div>
            </div>
          </Motion>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import * as THREE from "three";
import type { ContactFormData, ContactFormErrors } from "~/types/contact";

const { t, locale } = useI18n();

const isRtl = computed(() => locale.value === "fa");

const canvasContainer = ref<HTMLElement | null>(null);
const form = ref<ContactFormData>({ name: "", email: "", subject: "", message: "" });
const isSubmitting = ref(false);
const showSuccess = ref(false);
const showError = ref(false);
const errorMessage = ref("");
const fieldErrors = ref<ContactFormErrors>({});
const isMounted = ref(false);
// Set only when delivery itself failed (not on validation errors), so the
// error box can surface the direct-email fallback.
const sendFailed = ref(false);
// Netlify Forms honeypot value; real visitors never fill it.
const botField = ref("");
const copyStatus = ref("");

const CONTACT_EMAIL = "matinjahi@gmail.com";

// Language-neutral decoration (icons, gradients, links) plus the factual
// contact values, which are never translated. Only the label is localized.
const contactChannels = [
  {
    key: "email",
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    iconBg: "rgba(102, 126, 234, 0.1)",
    icon: '<svg class="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>',
  },
  {
    key: "telegram",
    value: "@Ritalleral",
    href: "https://t.me/Ritalleral",
    external: true,
    gradient: "linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)",
    iconBg: "rgba(6, 182, 212, 0.1)",
    icon: '<svg class="w-6 h-6 text-cyan-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.64-.203-.658-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.941z"/></svg>',
  },
  {
    key: "github",
    value: "@Matinj031",
    href: "https://github.com/Matinj031",
    external: true,
    gradient: "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)",
    iconBg: "rgba(168, 85, 247, 0.1)",
    icon: '<svg class="w-6 h-6 text-purple-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>',
  },
  {
    key: "linkedin",
    value: "Matin Jahi",
    href: "https://linkedin.com/in/matin-jahi",
    external: true,
    gradient: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    iconBg: "rgba(59, 130, 246, 0.1)",
    icon: '<svg class="w-6 h-6 text-blue-500" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
  },
];

const contacts = computed(() =>
  contactChannels.map((channel) => ({
    ...channel,
    label: t(`contact.contactLabels.${channel.key}`),
  })),
);

useLocalizedSeo("contact", {
  schema: ({ url, locale: currentLocale }) => ({
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: t("contact.metaTitle"),
    description: t("contact.metaDescription"),
    url,
    inLanguage: currentLocale,
    isPartOf: { "@id": "https://matinjahi.netlify.app/#website" },
    about: { "@id": "https://matinjahi.netlify.app/#person" },
  }),
});

let scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  particles: THREE.Points,
  animationId: number;

let handleResize: (() => void) | null = null;

let copyStatusTimer: ReturnType<typeof setTimeout> | undefined;

const copyEmail = async () => {
  try {
    await navigator.clipboard.writeText(CONTACT_EMAIL);
    copyStatus.value = t("contact.fallback.copied");
  } catch {
    copyStatus.value = t("contact.fallback.copyFailed");
  }
  // Clear the transient confirmation so a repeated copy is announced again.
  clearTimeout(copyStatusTimer);
  copyStatusTimer = setTimeout(() => {
    copyStatus.value = "";
  }, 4000);
};

const handleSubmit = async () => {
  // Reset errors
  showError.value = false;
  showSuccess.value = false;
  sendFailed.value = false;
  errorMessage.value = "";
  fieldErrors.value = {};

  // Client-side validation
  const errors: ContactFormErrors = {};

  if (!form.value.name.trim()) {
    errors.name = t("contact.errors.nameRequired");
  } else if (form.value.name.trim().length < 2) {
    errors.name = t("contact.errors.nameMin");
  }

  if (!form.value.email.trim()) {
    errors.email = t("contact.errors.emailRequired");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email.trim())) {
    errors.email = t("contact.errors.emailInvalid");
  }

  if (!form.value.subject.trim()) {
    errors.subject = t("contact.errors.subjectRequired");
  } else if (form.value.subject.trim().length < 3) {
    errors.subject = t("contact.errors.subjectMin");
  }

  if (!form.value.message.trim()) {
    errors.message = t("contact.errors.messageRequired");
  } else if (form.value.message.trim().length < 10) {
    errors.message = t("contact.errors.messageMin");
  }

  if (Object.keys(errors).length > 0) {
    fieldErrors.value = errors;
    return;
  }

  isSubmitting.value = true;

  try {
    // Netlify Forms: the "contact" form is registered at build time from
    // public/__forms.html, so the submission is posted to that static file.
    const res = await fetch("/__forms.html", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        "form-name": "contact",
        name: form.value.name,
        email: form.value.email,
        subject: form.value.subject,
        message: form.value.message,
        "bot-field": botField.value,
      }).toString(),
    });

    if (!res.ok) {
      throw new Error(`Form submission failed with HTTP ${res.status}`);
    }

    // Messages stay visible until the next submission (no auto-dismiss).
    showSuccess.value = true;
    form.value = { name: "", email: "", subject: "", message: "" };
  } catch (error) {
    console.error("Failed to send message:", error);
    errorMessage.value = t("contact.errors.generic");
    sendFailed.value = true;
    showError.value = true;
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(() => {
  // Set mounted flag for animations
  isMounted.value = true;

  if (!canvasContainer.value) return;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.z = 50;

  renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: false, // Disable antialiasing for better performance
    powerPreference: "high-performance",
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit pixel ratio
  canvasContainer.value.appendChild(renderer.domElement);

  const geometry = new THREE.BufferGeometry();
  // Reduced from 2000 to 800 particles for better performance
  const particleCount = 800;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 100;
    positions[i + 1] = (Math.random() - 0.5) * 100;
    positions[i + 2] = (Math.random() - 0.5) * 100;
    const color = new THREE.Color();
    color.setHSL(Math.random() * 0.2 + 0.6, 0.8, 0.6);
    colors[i] = color.r;
    colors[i + 1] = color.g;
    colors[i + 2] = color.b;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.2, // Slightly larger to compensate for fewer particles
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
  });
  particles = new THREE.Points(geometry, material);
  scene.add(particles);

  const animate = () => {
    animationId = requestAnimationFrame(animate);
    if (particles && renderer && scene && camera) {
      particles.rotation.y += 0.0005;
      particles.rotation.x += 0.0002;
      renderer.render(scene, camera);
    }
  };
  animate();


  // Handle window resize
  handleResize = () => {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  if (animationId) cancelAnimationFrame(animationId);
  if (renderer) {
    renderer.dispose();
    renderer.forceContextLoss();
  }
  if (particles) {
    particles.geometry.dispose();
    (particles.material as THREE.Material).dispose();
  }
  if (handleResize) {
    window.removeEventListener("resize", handleResize);
  }
  clearTimeout(copyStatusTimer);
});
</script>

<style scoped>
.icon-container {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  border: 1px solid var(--glass-border);
}

/* Narrow phones: smaller icon so the email address fits on one line. */
@media (max-width: 639px) {
  .icon-container {
    width: 48px;
    height: 48px;
  }
}

.form-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--muted-foreground);
  margin-bottom: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.form-input {
  width: 100%;
  padding: 1rem 1.25rem;
  border-radius: 1rem;
  background: var(--accent);
  border: 1px solid var(--border);
  color: var(--foreground);
  font-size: 1rem;
  transition: all 0.3s;
}

.form-input::placeholder {
  color: var(--muted-foreground);
  opacity: 0.6;
}

.form-input:focus {
  outline: none;
  background: var(--accent-hover);
  border-color: rgba(168, 85, 247, 0.5);
  box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1);
}

.error-message {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #ef4444;
  font-weight: 500;
}

/* Honeypot: removed from layout and view without display:none, which some
   bots detect. aria-hidden + tabindex="-1" keep it out of AT and tab order. */
.honeypot {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.copy-button {
  padding: 0.375rem 0.875rem;
  border-radius: 9999px;
  border: 1px solid var(--border);
  background: var(--accent);
  color: var(--foreground);
  font-size: 0.875rem;
  font-weight: 600;
  transition: background-color 0.2s;
}

.copy-button:hover {
  background: var(--accent-hover);
}

.copy-button:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}
</style>
