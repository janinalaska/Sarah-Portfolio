/* ==========================================================
   1. YOUR PROJECTS  (this is the part you edit)
   Each project has a title and a list of images. The FIRST image is the title image
   that is shown in the grid; the others appear when someone clicks / swipes.
   Example: */
     const PROJECTS = [
       { title: "Take Care", images: ["img/01.jpg"] },
       { title: "Abend an der Tankstelle", images: ["img/02.jpg"] },
       { title: "Q*T Bath", images: ["img/03.jpg", "img/003.jpg"] },
       { title: "Ich mag keine Hunde", images: ["img/04.jpg", "img/004.jpg", "img/0004.jpg"] },
       { title: "Brunch", images: ["img/05.jpg"] },
       { title: "Ferientagebuch", images: ["img/06.jpg", "img/006.jpg"] },
       { title: "Züri Müll", images: ["img/07.jpg", "img/007.jpg", "img/0007.jpg"] },
       { title: "Boobies und Haare", images: ["img/08.jpg"] },
       { title: "In der Nacht", images: ["img/09.jpg"] },
       { title: "Selectaautomat", images: ["img/10.jpg"] }
     ];


     
// Use your own PROJECTS if you filled them in, otherwise build the demo projects.
let k = 0;
const projects = PROJECTS.length ? PROJECTS : DEMO.map(([title, n], p) => ({
  title,
  images: Array.from({length: n}, (_, s) => placeholder(p, s, p + s + k++))
}));

/* ==========================================================
   3. BUILDING THE GRID
   For every project this creates:  <figure> [ image frame ] [ title + counter ] </figure>
   ========================================================== */

// The little arrow badge shown on phones (SVG drawing)
const ARROW = '<span class="hint" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>';
const grid = document.getElementById('grid');   // the empty grid from index.html

projects.forEach(p => {
  const len = p.images.length;     // how many images this project has
  const multi = len > 1;           // true if there is more than one image
  let idx = 0;                     // which image is currently shown (0 = the first)

  // The container for this project
  const fig = document.createElement('figure');
  fig.className = 'project';

  // The frame holding the image. With several images it is a <button> (clickable, works with keyboard),
  // with only one image it is a plain <div>.
  const frame = document.createElement(multi ? 'button' : 'div');
  frame.className = 'slide';

  // The image itself, starting with the title image
  const img = new Image();
  img.alt = p.title;
  img.loading = 'lazy';            // images far down the page load only when you get close
  img.src = p.images[0];
  frame.appendChild(img);

  // FIXED FRAME HEIGHT: the frame gets the height of the tallest image of this project,
  // so the row height never changes when you click through the images.
  // We load every image once to learn its shape (width / height), then use the "tallest" shape.
  const shapes = new Array(len).fill(null);
  p.images.forEach((src, i) => {
    const probe = new Image();
    probe.onload = () => {
      shapes[i] = probe.naturalWidth / probe.naturalHeight;
      // the smallest width/height value = the tallest image
      frame.style.aspectRatio = String(Math.min(...shapes.filter(Boolean)));
    };
    probe.src = src;
  });

  // The caption under the image: title on the left, counter ("1 / 3") on the right
  const cap = document.createElement('figcaption');
  const title = document.createElement('span');
  title.textContent = p.title;
  cap.appendChild(title);
  const count = document.createElement('span');
  count.className = 'count';
  cap.appendChild(count);

  // Shows image number n. The "+ len" and "% len" make it loop: after the last image comes the first.
  function show(n){
    idx = (n + len) % len;
    img.src = p.images[idx];
    count.textContent = `${idx + 1} / ${len}`;
  }

  // Only projects with several images get the click, swipe and arrow features.
  if (multi){
    frame.type = 'button';
    frame.setAttribute('aria-label', `Next image of ${p.title}`);   // for screen readers
    frame.insertAdjacentHTML('beforeend', ARROW);                    // add the arrow badge (shown on phones only)
    count.textContent = `1 / ${len}`;

    // Click (computer) or tap (phone) = next image
    frame.addEventListener('click', () => show(idx + 1));

    // Swipe on a phone: left = next image, right = previous image
    let sx = 0, sy = 0;   // where the finger touched down
    frame.addEventListener('touchstart', e => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, {passive: true});
    frame.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx;   // how far the finger moved sideways
      const dy = e.changedTouches[0].clientY - sy;   // ... and up/down
      // count it as a swipe only if it was mostly sideways and long enough (40px)
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)){
        e.preventDefault();                          // prevents the tap/click from also firing
        show(idx + (dx < 0 ? 1 : -1));
      }
    });
  }

  fig.append(frame, cap);   // put frame and caption into the project
  grid.appendChild(fig);    // put the project into the grid
});

/* ==========================================================
   4. SWITCHING BETWEEN THE PAGES (Illustrations / About)
   The menu links change the part after # in the address (#illustrations or #about).
   This code shows the matching page and hides the other one. No page reload needed.
   ========================================================== */
const views = {
  illustrations: document.getElementById('view-illustrations'),
  about: document.getElementById('view-about')
};

function route(){
  const h = location.hash.slice(1);                          // text after the "#"
  const name = h in views ? h : 'illustrations';             // unknown or empty = Illustrations
  for (const key in views) views[key].hidden = key !== name; // show one page, hide the other
  // underline the matching menu item
  document.querySelectorAll('.nav a').forEach(a =>
    a.setAttribute('aria-current', a.hash.slice(1) === name ? 'page' : 'false'));
  window.scrollTo(0, 0);                                     // jump back to the top of the new page
}
addEventListener('hashchange', route);   // run whenever the menu is clicked
route();                                 // and once when the page first loads
