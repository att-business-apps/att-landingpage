<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AuditWidget from "@/components/AuditWidget.vue";
import dineshPortrait from "@/assets/img/team/dinesh-founder.png";
import verdeScreen from "@/assets/img/project/c18/project-thum-vc.png";
import velourahScreen from "@/assets/img/project/c17/project-thum-vl.png";
import rakshaScreen from "@/assets/img/project/c12/project-thum-rr.png";

gsap.registerPlugin(ScrollTrigger);

const page = ref(null);
const canvas = ref(null);
const activeScreen = ref(0);
const activeStory = ref(0);
const stories = [
  {
    label: "Plan",
    title: "Make the value clear.",
    copy: "A warm, considered storefront helps people discover the right pieces for a home that feels like theirs.",
    signal: "Strategy before screens",
    project: "The Verde Cozy Co",
    discipline: "E-commerce · Home décor",
    image: verdeScreen,
    alt: "The Verde Cozy Co storefront design, from its welcoming homepage to product collections",
    href: "/project/the-verde-cozy-co",
  },
  {
    label: "Design",
    title: "Make choosing feel easy.",
    copy: "Velourah brings curated gifts, clear collections, and a direct ordering path into one elegant experience.",
    signal: "Useful by design",
    project: "Velourah",
    discipline: "E-commerce · Luxury gifting",
    image: velourahScreen,
    alt: "Velourah luxury gifting website, featuring its brand story and curated product collections",
    href: "/project/velourah",
  },
  {
    label: "Grow",
    title: "Build trust before hello.",
    copy: "A confident identity and clear digital presence help people feel ready to start a real estate conversation.",
    signal: "Built to improve",
    project: "Raksha Realty",
    discipline: "Brand · Real estate",
    image: rakshaScreen,
    alt: "Raksha Realty brand and website experience for a modern real estate advisory",
    href: "/project/raksha-realty",
  },
];

let renderer;
let scene;
let camera;
let filmMaterial;
let placeholderTexture;
let filmTextures = [];
let resizeObserver;
let context;
let storyTimer;
let manualStoryTimer;
let currentTextureIndex = 0;
let reducedMotion = false;

function setActiveScreen(index) {
  activeScreen.value = index;
  if (index === 1) startStoryTimer();
  else {
    stopStoryTimer();
    window.clearTimeout(manualStoryTimer);
    manualStoryTimer = undefined;
  }
}

function loadTexture(source) {
  return new Promise((resolve, reject) => {
    new THREE.TextureLoader().load(source, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      resolve(texture);
    }, undefined, reject);
  });
}

function createFilmScene() {
  if (!canvas.value) return;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    page.value?.classList.add("am-home-no-webgl");
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(canvas.value.clientWidth, canvas.value.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  camera.position.z = 1;
  const textures = stories.map((story) => loadTexture(story.image));
  placeholderTexture = new THREE.DataTexture(new Uint8Array([9, 12, 17, 255]), 1, 1);
  placeholderTexture.needsUpdate = true;
  filmMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uCurrent: { value: placeholderTexture },
      uNext: { value: placeholderTexture },
      uMix: { value: 0 },
      uScreenAspect: { value: 1 },
      uCurrentAspect: { value: 1 },
      uNextAspect: { value: 1 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uCurrent;
      uniform sampler2D uNext;
      uniform float uMix;
      uniform float uScreenAspect;
      uniform float uCurrentAspect;
      uniform float uNextAspect;
      varying vec2 vUv;
      vec2 coverUv(vec2 uv, float imageAspect) {
        if (imageAspect > uScreenAspect) {
          uv.x = (uv.x - 0.5) * (uScreenAspect / imageAspect) + 0.5;
        } else {
          uv.y = (uv.y - 0.5) * (imageAspect / uScreenAspect) + 0.5;
        }
        return uv;
      }
      void main() {
        vec2 uv = vUv;
        vec4 first = texture2D(uCurrent, coverUv(uv, uCurrentAspect));
        vec4 second = texture2D(uNext, coverUv(uv, uNextAspect));
        vec4 frame = mix(first, second, uMix);
        float vignette = 0.78 + 0.22 * (1.0 - smoothstep(0.2, 0.9, distance(vUv, vec2(0.5))));
        vec3 imageTone = pow(max(frame.rgb, vec3(0.0)), vec3(0.72)) * vec3(0.92, 0.95, 1.0);
        vec3 baseTone = vec3(0.025, 0.035, 0.05);
        vec3 color = mix(baseTone, imageTone, frame.a * 0.43 * vignette);
        gl_FragColor = vec4(color, 1.0);
      }
    `,
    depthWrite: false,
    depthTest: false,
  });
  const filmPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), filmMaterial);
  scene.add(filmPlane);

  Promise.all(textures).then((loadedTextures) => {
    if (!filmMaterial) {
      loadedTextures.forEach((texture) => texture.dispose());
      return;
    }
    filmTextures = loadedTextures;
    filmMaterial.uniforms.uCurrent.value = filmTextures[0];
    filmMaterial.uniforms.uNext.value = filmTextures[0];
    filmMaterial.uniforms.uCurrentAspect.value = filmTextures[0].image.width / filmTextures[0].image.height;
    filmMaterial.uniforms.uNextAspect.value = filmMaterial.uniforms.uCurrentAspect.value;
    if (activeStory.value !== 0) setStory(activeStory.value);
    renderer.render(scene, camera);
  }).catch(() => page.value?.classList.add("am-home-no-webgl"));

  const resize = () => {
    if (!canvas.value || !renderer || !camera) return;
    const width = canvas.value.clientWidth;
    const height = canvas.value.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    filmMaterial.uniforms.uScreenAspect.value = width / height;
    renderer.render(scene, camera);
  };
  resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas.value);
  renderer.render(scene, camera);
}

function setStory(index, manualSelection = false) {
  activeStory.value = index;
  if (manualSelection) {
    stopStoryTimer();
    window.clearTimeout(manualStoryTimer);
    manualStoryTimer = window.setTimeout(() => {
      manualStoryTimer = undefined;
      startStoryTimer();
    }, 12000);
  }
  if (filmMaterial && filmTextures[index] && index !== currentTextureIndex) {
    gsap.killTweensOf(filmMaterial.uniforms.uMix);
    filmMaterial.uniforms.uNext.value = filmTextures[index];
    filmMaterial.uniforms.uNextAspect.value = filmTextures[index].image.width / filmTextures[index].image.height;
    filmMaterial.uniforms.uMix.value = 0;
    const finishTransition = () => {
      filmMaterial.uniforms.uCurrent.value = filmTextures[index];
      filmMaterial.uniforms.uCurrentAspect.value = filmMaterial.uniforms.uNextAspect.value;
      filmMaterial.uniforms.uMix.value = 0;
      currentTextureIndex = index;
    };
    if (reducedMotion) {
      finishTransition();
      renderer?.render(scene, camera);
    }
    else gsap.to(filmMaterial.uniforms.uMix, {
      value: 1,
      duration: 1.2,
      ease: "sine.inOut",
      onUpdate: () => renderer?.render(scene, camera),
      onComplete: () => {
        finishTransition();
        renderer?.render(scene, camera);
      },
    });
  }
  if (!reducedMotion) {
    if (activeScreen.value === 1) {
      nextTick(() => {
        gsap.fromTo(".am-experience-title, .am-experience-body", { y: 6, autoAlpha: 0.82 }, { y: 0, autoAlpha: 1, duration: 0.28, stagger: 0.03, ease: "power1.out" });
      });
    }
  }
}

function startStoryTimer() {
  if (reducedMotion || storyTimer) return;
  storyTimer = window.setInterval(() => {
    if (document.visibilityState === "visible") {
      setStory((activeStory.value + 1) % stories.length);
    }
  }, 6500);
}

function stopStoryTimer() {
  window.clearInterval(storyTimer);
  storyTimer = undefined;
}

function scrollToScreen(index) {
  const screen = ["intro", "journey", "contact"][index];
  const target = page.value?.querySelector(`[data-screen="${screen}"]`);
  target?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
}

onMounted(async () => {
  document.documentElement.classList.add("am-home-snap-mode");
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  await nextTick();
  createFilmScene();
  setActiveScreen(0);

  context = gsap.context(() => {
    if (!reducedMotion) {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".am-home-hero .am-home-eyebrow", { y: 16, autoAlpha: 0, duration: 0.45 })
        .from(".am-home-title-line", { y: 42, autoAlpha: 0, duration: 0.72, stagger: 0.1 }, "-=0.12")
        .from(".am-home-intro, .am-home-actions", { y: 18, autoAlpha: 0, duration: 0.48, stagger: 0.1 }, "-=0.28")
        .from(".am-audit-wrap", { x: 36, autoAlpha: 0, duration: 0.75 }, "-=0.5");

      gsap.utils.toArray(".am-home-reveal").forEach((element) => {
        gsap.from(element, {
          y: 28,
          autoAlpha: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 84%", once: true },
        });
      });
    }

    ["intro", "journey", "contact"].forEach((screen, index) => {
      ScrollTrigger.create({
        trigger: `[data-screen="${screen}"]`,
        start: "top 55%",
        end: "bottom 45%",
        onEnter: () => setActiveScreen(index),
        onEnterBack: () => setActiveScreen(index),
      });
    });

  }, page.value);
  requestAnimationFrame(() => ScrollTrigger.refresh());
});

onBeforeUnmount(() => {
  stopStoryTimer();
  window.clearTimeout(manualStoryTimer);
  document.documentElement.classList.remove("am-home-snap-mode");
  context?.revert();
  resizeObserver?.disconnect();
  filmTextures.forEach((texture) => texture.dispose());
  placeholderTexture?.dispose();
  if (renderer) {
    renderer.dispose();
    renderer.forceContextLoss();
  }
  scene?.traverse((object) => object.geometry?.dispose?.());
  filmMaterial?.dispose();
  filmMaterial = null;
});
</script>

<template>
  <main ref="page" class="am-home" :class="`is-screen-${activeScreen}`">
    <canvas ref="canvas" class="am-webgl-canvas" aria-hidden="true"></canvas>
    <section class="am-home-screen am-home-hero" data-screen="intro" aria-labelledby="am-home-title">
      <div class="am-home-noise" aria-hidden="true"></div>

      <div class="am-home-layout">
        <div class="am-home-copy">
          <div class="am-home-eyebrow"><span></span> Dinesh <i></i> Independent digital consultant</div>
          <h1 id="am-home-title" class="am-home-title">
            <span class="am-home-title-line">Turn your website</span>
            <span class="am-home-title-line">into your next</span>
            <span class="am-home-title-line am-home-title-accent">source of leads.</span>
          </h1>
          <p class="am-home-intro">I’m Dinesh. Through <strong>amortree</strong>, I design and build digital experiences that help good businesses get noticed, earn trust, and win the next conversation.</p>
          <div class="am-home-actions">
            <a class="am-button am-button--gold" href="#contact">Tell me about your project <span aria-hidden="true">↗</span></a>
            <button class="am-button am-button--text" type="button" @click="scrollToScreen(1)">See how it works <span aria-hidden="true">↓</span></button>
          </div>
          <a class="am-mobile-audit-cta" href="/audit">Get a free website audit <span aria-hidden="true">↗</span></a>
          <div class="am-home-proof"><img :src="dineshPortrait" alt="" /><span>Work directly with Dinesh</span><i></i><span>From first idea to launch</span></div>
        </div>

        <div class="am-audit-wrap">
          <div class="am-audit-byline"><img :src="dineshPortrait" alt="" /><div><strong>A quick, useful first step</strong><span>Website audit with Dinesh</span></div><span class="am-live-dot" aria-hidden="true"></span></div>
          <AuditWidget />
          <p class="am-audit-footnote">No pressure. Just a clearer view of what to improve.</p>
        </div>
      </div>

      <div class="am-home-bottomline"><span>Independent by nature. Digital by passion.</span><button type="button" @click="scrollToScreen(1)">Scroll to explore <b aria-hidden="true">↓</b></button></div>
    </section>

    <section id="am-home-experience" class="am-home-screen am-home-experience" data-screen="journey" aria-labelledby="am-experience-title">
      <div class="am-experience-layout">
        <div class="am-experience-copy am-home-reveal">
          <div class="am-home-eyebrow am-home-eyebrow--muted"><span></span> Designed to move people forward</div>
          <div class="am-experience-step"><span>{{ stories[activeStory].signal }}</span></div>
          <h2 id="am-experience-title" class="am-experience-title">{{ stories[activeStory].title }}</h2>
          <p class="am-experience-body">{{ stories[activeStory].copy }}</p>
          <div class="am-story-switch" role="tablist" aria-label="Explore selected website work">
            <button v-for="(story, index) in stories" :key="story.label" type="button" role="tab" :aria-selected="activeStory === index" :class="{ 'is-active': activeStory === index }" @click="setStory(index, true)">
              {{ story.label }}
            </button>
          </div>
          <a class="am-inline-link" href="/services">Explore what I do <span aria-hidden="true">↗</span></a>
        </div>
        <a class="am-project-film-caption" :href="stories[activeStory].href"><span><i>Selected project</i><strong>{{ stories[activeStory].project }}</strong><small>{{ stories[activeStory].discipline }}</small></span><span class="am-showcase-prompt">Explore case study <b aria-hidden="true">↗</b></span></a>
      </div>
    </section>

    <section id="contact" class="am-home-screen am-home-contact" data-screen="contact" aria-labelledby="am-contact-title">
      <div class="am-contact-glow" aria-hidden="true"></div>
      <div class="am-contact-layout">
        <div class="am-contact-copy am-home-reveal">
          <div class="am-home-eyebrow"><span></span> Selected work <i></i> Personal attention</div>
          <h2 id="am-contact-title">Make your next<br /><em>move count.</em></h2>
          <p>Tell me what you’re building, what’s stuck, or where you want to go. I’ll help you find a practical next step.</p>
          <div class="am-contact-actions">
            <a class="am-button am-button--gold" href="/contact">Start a conversation <span aria-hidden="true">↗</span></a>
            <a class="am-button am-button--outline" href="https://wa.me/917975859061/?text=Hi%20Dinesh%2C%20I%27d%20like%20to%20talk%20about%20a%20project.">WhatsApp Dinesh</a>
          </div>
          <div class="am-contact-email"><span>Or write directly</span><a href="mailto:hi@amortree.com">hi@amortree.com</a></div>
        </div>

        <div class="am-work-list am-home-reveal">
          <div class="am-work-intro"><span class="am-work-heading">Selected work</span><p>A closer look at the digital experiences behind three very different businesses.</p></div>
          <a class="am-work-card am-work-card--verde" href="/project/the-verde-cozy-co"><span class="am-work-index">Shopify · Home décor</span><strong>The Verde Cozy Co</strong><small>A warm storefront built to make thoughtful home finds easier to discover.</small><b aria-hidden="true">↗</b></a>
          <a class="am-work-card am-work-card--velourah" href="/project/velourah"><span class="am-work-index">E-commerce · Luxury gifting</span><strong>Velourah</strong><small>Curated gifting, simple WhatsApp ordering, and connected customer workflows.</small><b aria-hidden="true">↗</b></a>
          <a class="am-work-card am-work-card--raksha" href="/project/raksha-realty"><span class="am-work-index">Brand · Real estate</span><strong>Raksha Realty</strong><small>A modern identity and digital presence for a real estate advisory.</small><b aria-hidden="true">↗</b></a>
          <a class="am-all-work" href="/projects">Explore all projects <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <div class="am-contact-bottom"><a href="/">amortree</a><span>Dinesh · Independent Digital Consultant</span><button type="button" @click="scrollToScreen(0)">Back to top ↑</button></div>
    </section>

    <nav class="am-screen-nav" aria-label="Homepage sections">
      <button v-for="(screen, index) in ['Start', 'Experience', 'Contact']" :key="screen" type="button" :aria-label="`Go to ${screen}`" :aria-current="activeScreen === index ? 'step' : undefined" :class="{ 'is-active': activeScreen === index }" @click="scrollToScreen(index)"><span></span></button>
    </nav>
  </main>
</template>

<style>
html.am-home-snap-mode { scroll-snap-type: y proximity; scroll-behavior: smooth; scroll-padding-top: 0; background: #080a0d; }
html.am-home-snap-mode body { overflow-x: hidden; background: #080a0d; }
html.am-home-snap-mode .am-home-screen { scroll-snap-align: start; }

.am-home { --am-gold: #ffd34d; --am-ink: #080a0d; --am-muted: #aab3c0; position: relative; overflow: clip; color: #f7f8fb; background: var(--am-ink); font-family: inherit; }
.am-home-screen { position: relative; min-height: 100svh; isolation: isolate; overflow: hidden; }
.am-home-hero { display: flex; align-items: center; background: linear-gradient(90deg, rgba(5,8,12,.86) 0%, rgba(5,8,12,.78) 42%, rgba(5,8,12,.62) 76%, rgba(5,8,12,.68) 100%), radial-gradient(ellipse at 72% 46%, rgba(24,33,42,.34) 0%, rgba(11,14,18,.42) 48%, rgba(8,10,13,.52) 82%); }
.am-home-noise { position: absolute; z-index: -1; inset: 0; opacity: .18; background-image: linear-gradient(rgba(190,207,230,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(190,207,230,.045) 1px, transparent 1px); background-size: 72px 72px; mask-image: linear-gradient(90deg, transparent, #000 34%, #000); }
.am-home-layout { display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(380px, .82fr); align-items: center; gap: clamp(3rem, 7vw, 7.5rem); width: min(1320px, 100%); margin: 0 auto; padding: 7.5rem clamp(1.25rem, 6vw, 5.5rem) 5rem; }
.am-home-copy { max-width: 680px; }
.am-home-eyebrow { display: inline-flex; align-items: center; gap: .65rem; margin-bottom: 1.5rem; color: #e8c756; font-size: .68rem; font-weight: 800; letter-spacing: .15em; text-transform: uppercase; }
.am-home-eyebrow > span:first-child, .am-live-dot { width: .45rem; height: .45rem; flex: 0 0 auto; border-radius: 50%; background: var(--am-gold); box-shadow: 0 0 14px rgba(255,211,77,.75); }
.am-home-eyebrow i { width: 3px; height: 3px; border-radius: 50%; background: #6b7480; }
.am-home-title { display: flex; flex-direction: column; margin: 0; color: #f7f8fb; font-size: clamp(3rem, 4.55vw, 4.65rem); font-weight: 650; letter-spacing: -.065em; line-height: 1.01; }
.am-home-title-line { display: block; }
.am-home-title-accent { color: var(--am-gold); }
.am-home-intro { max-width: 590px; margin: 1.65rem 0 0; color: #aab3c0; font-size: clamp(1rem, 1.3vw, 1.12rem); line-height: 1.8; }
.am-home-intro strong { color: #fff; }
.am-home-actions, .am-contact-actions { display: flex; flex-wrap: wrap; align-items: center; gap: .8rem; margin-top: 1.7rem; }
.am-mobile-audit-cta { display: none; }
.am-button { display: inline-flex; align-items: center; justify-content: center; gap: .85rem; min-height: 3.2rem; padding: .85rem 1.15rem; border: 1px solid transparent; border-radius: 999px; font-size: .84rem; font-weight: 800; text-decoration: none; transition: transform .22s ease, background .22s ease, border-color .22s ease, box-shadow .22s ease; }
.am-button:hover { transform: translateY(-2px); }
.am-button:focus-visible, .am-home a:focus-visible, .am-story-switch button:focus-visible, .am-screen-nav button:focus-visible { outline: 2px solid var(--am-gold); outline-offset: 4px; }
.am-button--gold { background: var(--am-gold); color: #111318; box-shadow: 0 12px 32px rgba(255,211,77,.12); }
.am-button--gold:hover { background: #ffdf70; color: #111318; box-shadow: 0 15px 40px rgba(255,211,77,.25); }
.am-button--text { padding-inline: .35rem; background: transparent; color: #e4e8ef; cursor: pointer; }
.am-button--text:hover { color: var(--am-gold); }
.am-button--outline { border-color: rgba(255,255,255,.2); background: transparent; color: #f7f8fb; }
.am-button--outline:hover { border-color: var(--am-gold); color: var(--am-gold); }
.am-home-proof { display: flex; align-items: center; gap: .75rem; margin-top: 2rem; color: #98a3b2; font-size: .72rem; }
.am-home-proof img, .am-audit-byline img { width: 2.1rem; height: 2.1rem; border: 1px solid rgba(255,211,77,.52); border-radius: 50%; object-fit: cover; object-position: center 20%; }
.am-home-proof i { width: 3px; height: 3px; border-radius: 50%; background: #586273; }
.am-audit-wrap { justify-self: end; width: 100%; max-width: 500px; }
.am-audit-byline { display: flex; align-items: center; gap: .75rem; margin: 0 0 .8rem .25rem; }
.am-audit-byline img { width: 2.5rem; height: 2.5rem; }
.am-audit-byline div { display: flex; flex-direction: column; gap: .12rem; }
.am-audit-byline strong { color: #f3f5f8; font-size: .8rem; }
.am-audit-byline div span { color: #8b96a5; font-size: .72rem; }
.am-live-dot { width: .4rem; height: .4rem; margin-left: auto; }
.am-audit-footnote { margin: .8rem 0 0; color: #788393; font-size: .68rem; text-align: center; }
.am-home-bottomline { position: absolute; right: clamp(1.25rem, 6vw, 5.5rem); bottom: 1.4rem; left: clamp(1.25rem, 6vw, 5.5rem); display: flex; justify-content: space-between; color: #6e7988; font-size: .65rem; letter-spacing: .12em; text-transform: uppercase; }
.am-home-bottomline button { border: 0; background: none; color: #98a3b2; font: inherit; text-transform: inherit; letter-spacing: inherit; cursor: pointer; }
.am-home-bottomline b { margin-left: .4rem; color: var(--am-gold); }

.am-home-experience { display: flex; align-items: center; background: radial-gradient(ellipse at 70% 48%, rgba(18,27,37,.18) 0%, rgba(9,13,18,.2) 50%, rgba(8,10,13,.28) 84%); }
.am-home-experience::after { position: absolute; z-index: 0; inset: 0; background: linear-gradient(90deg, rgba(5,8,12,.84) 0%, rgba(5,8,12,.74) 34%, rgba(5,8,12,.56) 74%, rgba(5,8,12,.64) 100%), linear-gradient(0deg, rgba(5,8,12,.42), rgba(5,8,12,.14) 54%); content: ""; pointer-events: none; }
.am-webgl-canvas { position: fixed; z-index: 1; inset: 0; width: 100vw; height: 100svh; opacity: 1; outline: none; pointer-events: none; touch-action: pan-y; }
.am-home-screen { z-index: 2; }
.am-experience-layout { position: relative; z-index: 2; display: flex; align-items: center; width: min(1320px, 100%); min-height: 100svh; margin: 0 auto; padding: 7rem clamp(1.25rem, 6vw, 5.5rem) 5rem; pointer-events: none; }
.am-experience-copy { position: relative; z-index: 2; width: min(41%, 500px); padding: 1.1rem 1.2rem 1.35rem 0; pointer-events: auto; text-shadow: 0 2px 22px rgba(0,0,0,.34); }
.am-home-eyebrow--muted { color: #bbc5d3; }
.am-experience-step { display: flex; align-items: center; margin: 2.3rem 0 .9rem; color: var(--am-gold); font-size: .7rem; font-weight: 800; letter-spacing: .15em; text-transform: uppercase; }
.am-experience-step span { color: var(--am-gold); font-weight: 700; letter-spacing: .1em; }
.am-experience-title { max-width: 13ch; margin: 0; color: #f4f6f8; font-size: clamp(2.8rem, 4.3vw, 4.5rem); font-weight: 650; letter-spacing: -.065em; line-height: 1; }
.am-experience-body { max-width: 430px; margin: 1.3rem 0 0; color: #9ba7b6; font-size: 1rem; line-height: 1.8; }
.am-story-switch { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 1.75rem; }
.am-story-switch button { display: inline-flex; align-items: center; gap: .5rem; padding: .6rem .75rem; border: 1px solid rgba(255,255,255,.1); border-radius: 999px; background: rgba(255,255,255,.025); color: #a9b4c2; font-size: .72rem; font-weight: 700; cursor: pointer; transition: border-color .22s ease, background .22s ease, color .22s ease; }
.am-story-switch button:hover, .am-story-switch button.is-active { border-color: rgba(255,211,77,.48); background: rgba(255,211,77,.09); color: #fff; }
.am-story-switch button { position: relative; overflow: hidden; }
.am-inline-link { display: inline-flex; align-items: center; gap: .7rem; margin-top: 1.3rem; color: var(--am-gold); font-size: .82rem; font-weight: 800; text-decoration: none; }
.am-project-film-caption { position: absolute; right: clamp(2rem, 6vw, 5.5rem); bottom: 6rem; display: flex; align-items: end; gap: 2rem; color: inherit; text-decoration: none; pointer-events: auto; }
.am-project-film-caption > span:first-child { display: flex; flex-direction: column; gap: .3rem; }
.am-project-film-caption i { color: var(--am-gold); font-size: .62rem; font-style: normal; font-weight: 800; letter-spacing: .15em; text-transform: uppercase; }
.am-project-film-caption strong { color: #fff; font-size: clamp(1.35rem, 2vw, 1.85rem); letter-spacing: -.035em; }
.am-project-film-caption small { color: #d1d7e0; font-size: .72rem; }
.am-showcase-prompt { display: inline-flex; align-items: center; gap: .55rem; padding: .75rem 1rem; border: 1px solid rgba(255,255,255,.3); border-radius: 999px; color: #fff; font-size: .7rem; font-weight: 750; backdrop-filter: blur(8px); }
.am-home-contact { display: flex; align-items: center; background: linear-gradient(90deg, rgba(5,8,12,.88) 0%, rgba(5,8,12,.82) 56%, rgba(5,8,12,.7) 100%), radial-gradient(ellipse at 10% 85%, rgba(42,80,119,.08), transparent 40%), rgba(9,12,16,.4); }
.am-contact-glow { position: absolute; z-index: -1; top: -18rem; right: -8rem; width: 40rem; height: 40rem; border-radius: 50%; background: radial-gradient(circle, rgba(255,211,77,.1), transparent 68%); }
.am-contact-layout { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(330px, .8fr); align-items: center; gap: clamp(2.5rem, 7vw, 6rem); width: min(1180px, 100%); margin: 0 auto; padding: 7rem clamp(1.25rem, 6vw, 5.5rem) 6rem; }
.am-contact-copy h2 { margin: 0; color: #f4f6f8; font-size: clamp(3rem, 4.8vw, 4.8rem); font-weight: 650; letter-spacing: -.065em; line-height: .98; }
.am-contact-copy h2 em { color: var(--am-gold); font-style: normal; }
.am-contact-copy > p { max-width: 440px; margin: 1.5rem 0 0; color: #9ba7b6; font-size: 1rem; line-height: 1.8; }
.am-contact-email { display: flex; flex-direction: column; gap: .28rem; margin-top: 2rem; color: #7d8998; font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; }
.am-contact-email a { color: #e5eaf1; font-size: .92rem; font-weight: 700; letter-spacing: 0; text-decoration: none; text-transform: none; }
.am-work-list { align-self: center; }
.am-work-intro { margin-bottom: 1.15rem; }
.am-work-heading { display: block; color: #d5deea; font-size: .68rem; font-weight: 800; letter-spacing: .15em; text-transform: uppercase; }
.am-work-intro p { margin: .5rem 0 0; color: #8995a4; font-size: .78rem; line-height: 1.6; }
.am-work-list > .am-work-card { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: .48rem; min-height: 7rem; margin-bottom: .65rem; padding: .9rem 2.5rem .9rem 1rem; overflow: hidden; border: 1px solid rgba(255,255,255,.1); border-radius: .9rem; background: linear-gradient(110deg, rgba(255,255,255,.055), rgba(255,255,255,.018)); color: #fff; text-decoration: none; transition: transform .24s ease, border-color .24s ease, background .24s ease; }
.am-work-list > .am-work-card::after { position: absolute; top: -2.5rem; right: -2rem; width: 7rem; height: 7rem; border-radius: 50%; background: var(--work-glow, rgba(255,211,77,.13)); filter: blur(28px); content: ""; opacity: .55; transition: opacity .24s ease; }
.am-work-card--verde { --work-glow: rgba(151,194,134,.3); }
.am-work-card--velourah { --work-glow: rgba(196,174,208,.3); }
.am-work-card--raksha { --work-glow: rgba(231,169,105,.3); }
.am-work-list > .am-work-card:hover { transform: translateY(-3px); border-color: rgba(255,211,77,.46); background: rgba(255,255,255,.065); }
.am-work-card > * { position: relative; z-index: 1; }
.am-work-index { display: flex; align-items: center; gap: .7rem; color: var(--am-gold); font-size: .61rem; font-weight: 800; letter-spacing: .08em; }
.am-work-list .am-work-card strong { font-size: 1rem; letter-spacing: -.02em; }
.am-work-list .am-work-card small { max-width: 30rem; color: #9ba7b6; font-size: .72rem; line-height: 1.5; }
.am-work-list .am-work-card b { position: absolute; z-index: 2; top: 1rem; right: 1rem; color: #d9e0e9; font-size: 1rem; font-weight: 500; transition: transform .24s ease, color .24s ease; }
.am-work-list > .am-work-card:hover b { transform: translate(2px,-2px); color: var(--am-gold); }
.am-all-work { display: inline-flex; align-items: center; gap: .6rem; margin-top: .3rem; color: var(--am-gold); font-size: .76rem; font-weight: 800; text-decoration: none; }
.am-contact-bottom { position: absolute; right: clamp(1.25rem, 6vw, 5.5rem); bottom: 1.3rem; left: clamp(1.25rem, 6vw, 5.5rem); display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-top: .9rem; border-top: 1px solid rgba(255,255,255,.1); color: #788494; font-size: .67rem; }
.am-contact-bottom a { color: #f3f5f8; font-size: .8rem; font-weight: 800; text-decoration: none; }
.am-contact-bottom button { border: 0; background: none; color: var(--am-gold); font: inherit; cursor: pointer; }
.am-screen-nav { position: fixed; z-index: 30; top: 50%; right: 1.1rem; display: flex; flex-direction: column; gap: .6rem; transform: translateY(-50%); }
.am-screen-nav button { display: grid; width: 1.3rem; height: 1.3rem; place-items: center; border: 0; background: transparent; cursor: pointer; }
.am-screen-nav button span { width: .34rem; height: .34rem; border: 1px solid #727f8f; border-radius: 50%; transition: width .2s ease, height .2s ease, background .2s ease, border-color .2s ease; }
.am-screen-nav button.is-active span { width: .55rem; height: .55rem; border-color: var(--am-gold); background: var(--am-gold); box-shadow: 0 0 12px rgba(255,211,77,.55); }

.am-home .aw-card { border-color: rgba(255,211,77,.24); background: rgba(17,20,25,.92); box-shadow: 0 28px 90px rgba(0,0,0,.52), 0 0 90px rgba(255,211,77,.055); }
.am-home .aw-title { font-size: 1.35rem; }
.am-home .aw-trust-row { row-gap: .6rem; }

@media (max-width: 900px) {
  .am-home-layout { grid-template-columns: minmax(0, 1fr) minmax(340px, .86fr); gap: 2rem; padding-inline: 2rem; }
  .am-home-title { font-size: clamp(3rem, 5.4vw, 4.2rem); }
  .am-experience-layout { padding-inline: 2rem; }
  .am-contact-layout { gap: 2.2rem; padding-inline: 2rem; }
}
@media (max-width: 700px) {
  html.am-home-snap-mode { scroll-snap-type: y proximity; }
  .am-home-screen { min-height: 100svh; overflow: visible; }
  .am-home-layout { grid-template-columns: 1fr; gap: 1.6rem; align-items: start; padding: 7rem 1.2rem 4.5rem; }
  .am-home-title { font-size: clamp(2.55rem, 10.5vw, 3.8rem); }
  .am-home-intro { margin-top: 1rem; font-size: .94rem; }
  .am-home-actions { margin-top: 1rem; }
  .am-home-proof { margin-top: 1.1rem; }
  .am-audit-wrap { justify-self: stretch; max-width: none; }
  .am-home .aw-card { max-width: none; padding: 1.35rem 1.15rem; border-radius: 1.25rem; }
  .am-home .aw-title { font-size: 1.08rem; }
  .am-home .aw-trust-row { font-size: .65rem; }
  .am-audit-byline { margin-bottom: .55rem; }
  .am-home-bottomline { bottom: .75rem; font-size: .55rem; }
  .am-home-bottomline > span { max-width: 53%; }
  .am-webgl-canvas { opacity: 1; }
  .am-home-hero { display: block; min-height: auto; padding-bottom: .5rem; }
  .am-home-layout { display: grid; width: 100%; max-width: 100%; min-width: 0; box-sizing: border-box; gap: 1rem; padding: 5.25rem 1.1rem 1.2rem; }
  .am-home-layout { grid-template-columns: minmax(0, 1fr); }
  .am-home-copy, .am-audit-wrap { width: 100%; max-width: none; min-width: 0; }
  .am-home-actions .am-button--text, .am-home-proof, .am-audit-byline, .am-mobile-audit-cta, .am-audit-footnote { display: none; }
  .am-audit-wrap { display: block; justify-self: stretch; width: 100%; max-width: none; min-width: 0; margin-top: .25rem; }
  .am-home .aw-card { width: 100%; max-width: 100%; min-width: 0; box-sizing: border-box; padding: 1rem .95rem; }
  .am-home .aw-sub { margin-top: .45rem; font-size: .78rem; line-height: 1.45; }
  .am-home .aw-trust-row { display: none; }
  .am-home-eyebrow { margin-bottom: .9rem; font-size: .61rem; letter-spacing: .12em; }
  .am-home-title { font-size: clamp(2.1rem, 8.3vw, 3.1rem); line-height: 1; }
  .am-home-title-line { white-space: nowrap; }
  .am-home-intro { width: 100%; max-width: 36rem; margin-top: .8rem; font-size: .9rem; line-height: 1.6; }
  .am-home-actions { gap: .35rem .65rem; margin-top: .85rem; }
  .am-home-actions .am-button { min-height: 2.8rem; padding: .7rem .9rem; font-size: .76rem; white-space: nowrap; }
  .am-home-proof { flex-wrap: wrap; gap: .5rem; margin-top: .8rem; font-size: .66rem; }
  .am-home-proof img { width: 1.85rem; height: 1.85rem; }
  .am-audit-byline img { width: 2rem; height: 2rem; }
  .am-audit-footnote { margin-top: .5rem; }
  .am-home-bottomline { position: relative; inset: auto; gap: .75rem; margin: 0 1.1rem 1rem; padding-top: .7rem; border-top: 1px solid rgba(255,255,255,.1); font-size: .52rem; }
  .am-home-bottomline > span { max-width: 48%; }
  .am-home-bottomline button { text-align: right; }
  .am-home-experience { display: block; }
  .am-experience-layout { align-items: end; width: 100%; min-height: 100svh; margin: 0; padding: 5rem 1rem 2.8rem; }
  .am-experience-copy { width: 100%; padding: 1.1rem 1rem 1rem; border: 1px solid rgba(255,255,255,.12); border-radius: 1rem; background: rgba(8,10,13,.68); backdrop-filter: blur(8px); }
  .am-project-film-caption { display: none; }
  .am-home-experience::after { background: linear-gradient(0deg, rgba(5,8,12,.84), rgba(5,8,12,.42) 72%); }
  .am-showcase-prompt { padding: .55rem .75rem; font-size: .6rem; }
  .am-experience-step { margin: 0 0 .7rem; font-size: .61rem; }
  .am-experience-title { max-width: 14ch; font-size: clamp(2.15rem, 8.5vw, 2.9rem); }
  .am-experience-body { margin-top: .65rem; font-size: .87rem; line-height: 1.55; }
  .am-story-switch { gap: .4rem; margin-top: .85rem; }
  .am-story-switch button { min-height: 2.75rem; padding: .55rem .8rem; font-size: .68rem; }
  .am-inline-link { margin-top: .9rem; font-size: .75rem; }
  .am-home-contact { display: block; min-height: auto; padding: 5rem 0 0; }
  .am-contact-layout { width: 100%; max-width: 100%; min-width: 0; box-sizing: border-box; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 1.5rem; padding: 0 1.1rem 1.3rem; }
  .am-contact-copy h2 { font-size: clamp(2.5rem, 10vw, 3.4rem); line-height: .94; }
  .am-contact-copy > p { margin-top: .7rem; font-size: .88rem; line-height: 1.55; }
  .am-contact-actions { gap: .45rem; margin-top: .8rem; }
  .am-contact-actions .am-button { min-height: 2.75rem; padding: .65rem .8rem; font-size: .72rem; }
  .am-contact-email { margin-top: .85rem; }
  .am-work-intro { margin-bottom: .5rem; }
  .am-work-intro p { margin-top: .2rem; font-size: .68rem; }
  .am-work-list > .am-work-card { min-height: 4.55rem; gap: .25rem; margin-bottom: .35rem; padding: .55rem 2.3rem .55rem .8rem; }
  .am-work-list .am-work-card strong { font-size: .86rem; }
  .am-work-list .am-work-card small { display: none; }
  .am-work-index { font-size: .56rem; }
  .am-all-work { margin-top: .25rem; font-size: .7rem; }
  .am-contact-bottom { position: relative; inset: auto; margin: 0 1.1rem; padding: .8rem 0 1rem; font-size: .55rem; }
  .am-contact-bottom > span { display: none; }
  .am-screen-nav { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  html.am-home-snap-mode { scroll-behavior: auto; scroll-snap-type: y proximity; }
  .am-home *, .am-home *::before, .am-home *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; }
}
</style>
