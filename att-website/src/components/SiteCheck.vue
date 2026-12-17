<script setup>
import { computed, ref } from "vue";

const checks = [
  { q: "A new visitor understands what you do within five seconds", tip: "Say what you offer, and for whom, in the first headline." },
  { q: "Your site is comfortable to use on a phone", tip: "Check text size, button spacing and forms on a real phone." },
  { q: "Every page has an obvious next step", tip: "Give each page one clear button." },
  { q: "People can see proof that you deliver", tip: "Add real projects, reviews or client names." },
  { q: "Contacting you takes under a minute", tip: "Shorten the form and offer WhatsApp or a call." },
  { q: "You know where your enquiries come from", tip: "Set up tracking for forms, calls and WhatsApp clicks." },
];
const yes = ref([]);
const gaps = computed(() => checks.filter((c) => !yes.value.includes(c.q)));
const message = computed(() => {
  const text = gaps.value.length
    ? `Hi Dinesh, I did the website check. I'd like help with: ${gaps.value.map((c) => c.q).join("; ")}.`
    : "Hi Dinesh, my website passed your check. I'd like to talk about what's next.";
  return `https://wa.me/917975859061/?text=${encodeURIComponent(text)}`;
});
</script>

<template>
  <section class="sc" aria-labelledby="sc-title">
    <div class="sc__wrap">
      <div>
        <h2 id="sc-title">Is your website <em>pulling its weight?</em></h2>
        <p class="sc__lead">Tick what’s already true. It takes 30 seconds.</p>
        <ul>
          <li v-for="c in checks" :key="c.q">
            <label><input v-model="yes" type="checkbox" :value="c.q" /><span>{{ c.q }}</span></label>
          </li>
        </ul>
      </div>
      <aside>
        <p class="sc__score" role="status"><strong>{{ yes.length }}</strong> of {{ checks.length }} in place</p>
        <div class="sc__bar" aria-hidden="true"><i :style="{ width: `${(yes.length / checks.length) * 100}%` }"></i></div>
        <template v-if="gaps.length">
          <h3>Fix this next</h3>
          <p>{{ gaps[0].tip }}</p>
        </template>
        <template v-else>
          <h3>Strong foundation</h3>
          <p>The next step is bringing more of the right people to it.</p>
        </template>
        <a :href="message" target="_blank" rel="noopener">Send my result on WhatsApp</a>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.sc { position: relative; z-index: 2; padding: 5rem clamp(1.15rem, 4vw, 3rem); color: #111318; background: #f4f1e8; }
.sc__wrap { display: grid; grid-template-columns: 1.4fr 1fr; gap: clamp(2rem, 5vw, 4rem); width: min(1150px, 100%); margin: 0 auto; align-items: center; }
.sc h2 { margin: 0; color: #111318; font-size: clamp(2rem, 3.6vw, 3.1rem); line-height: 1.12; letter-spacing: -0.04em; }
.sc h2 em { color: #8a6500; font-style: normal; }
.sc__lead { color: #4a515c; }
.sc ul { display: grid; gap: 0.6rem; margin: 1.5rem 0 0; padding: 0; list-style: none; }
.sc label { display: flex; gap: 0.8rem; align-items: center; margin: 0; padding: 0.85rem 1rem; border: 1px solid #ddd6c4; border-radius: 12px; background: #fff; cursor: pointer; }
.sc label:has(input:checked) { border-color: #b98a00; background: #fff6d6; }
.sc label:focus-within { outline: 2px solid #111318; outline-offset: 2px; }
.sc input { width: 1.15rem; height: 1.15rem; flex: none; accent-color: #8a6500; }
.sc aside { padding: 2rem; border-radius: 18px; background: #111318; color: #c3ccd8; }
.sc aside h3 { margin: 1.5rem 0 0.4rem; color: #ffd34d; font-size: 1.1rem; }
.sc__score { margin: 0; }
.sc__score strong { margin-right: 0.4rem; color: #fff; font-size: 3.5rem; line-height: 1; }
.sc__bar { height: 8px; margin-top: 0.8rem; overflow: hidden; border-radius: 99px; background: #2a2f38; }
.sc__bar i { display: block; height: 100%; background: #ffd34d; transition: width 0.3s ease; }
.sc aside a { display: block; margin-top: 1.25rem; padding: 0.9rem 1rem; border-radius: 999px; background: #ffd34d; color: #111318; font-weight: 700; text-align: center; text-decoration: none; }
@media (max-width: 800px) { .sc__wrap { grid-template-columns: 1fr; } .sc { padding-block: 3.5rem; } }
</style>
