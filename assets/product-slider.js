/*
  <product-slider>
  Wraps a scrollable track ([data-slider-track]) and optional prev / next
  buttons ([data-slider-arrow="prev|next"]). Arrows scroll one "page" of cards
  and disable themselves at either end.
  It is a custom element so it starts itself whenever its markup is inserted,
  including after <product-recommendations> swaps in the fetched content.
*/
if (!customElements.get('product-slider')) {
  customElements.define(
    'product-slider',
    class ProductSlider extends HTMLElement {
      connectedCallback() {
        this.track = this.querySelector('[data-slider-track]');
        if (!this.track) return;

        this.prevButton = this.querySelector('[data-slider-arrow="prev"]');
        this.nextButton = this.querySelector('[data-slider-arrow="next"]');
        if (!this.prevButton || !this.nextButton) return;

        this.update = this.update.bind(this);
        this.onPrev = () => this.scrollPage(-1);
        this.onNext = () => this.scrollPage(1);

        this.prevButton.addEventListener('click', this.onPrev);
        this.nextButton.addEventListener('click', this.onNext);
        this.track.addEventListener('scroll', this.update, { passive: true });
        window.addEventListener('resize', this.update);
        this.update();
      }

      disconnectedCallback() {
        window.removeEventListener('resize', this.update);
      }

      update() {
        const { scrollLeft, scrollWidth, clientWidth } = this.track;
        this.prevButton.disabled = scrollLeft <= 2;
        this.nextButton.disabled = scrollLeft >= scrollWidth - clientWidth - 2;
      }

      scrollPage(direction) {
        const item = this.track.firstElementChild;
        if (!item) return;

        const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
        const step = item.offsetWidth + gap;
        const perPage = Math.max(1, Math.floor((this.track.clientWidth + gap) / step));
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        this.track.scrollBy({ left: direction * perPage * step, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    }
  );
}