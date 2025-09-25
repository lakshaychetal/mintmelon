/* Main JS: menu, carousel, forms, analytics, calendly */
(function(){
  const $ = (s, r=document)=>r.querySelector(s);
  const $$ = (s, r=document)=>Array.from(r.querySelectorAll(s));

  // Mobile menu toggle
  const menuBtn = $('.menu-toggle');
  const nav = $('.nav');
  if(menuBtn){
    menuBtn.addEventListener('click', ()=>{
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // Header shadow on scroll
  const header = document.querySelector('.header');
  if(header){
    const onScroll=()=>{
      if(window.scrollY>6) header.classList.add('header--scrolled');
      else header.classList.remove('header--scrolled');
    };
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
  }

  // Smooth scroll
  $$('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', e=>{
      const id=a.getAttribute('href');
      if(id && id.length>1){
        const el=$(id);
        if(el){
          e.preventDefault();
          el.scrollIntoView({behavior:'smooth'});
        }
      }
    });
  });

  // Simple carousel: allow arrow key scroll on container
  $$('.carousel-track').forEach(track=>{
    track.addEventListener('keydown', (e)=>{
      if(e.key==='ArrowRight') track.scrollBy({left:280, behavior:'smooth'});
      if(e.key==='ArrowLeft') track.scrollBy({left:-280, behavior:'smooth'});
    });
  });

  // Hydrate testimonials from JSON if present
  (async function(){
    const track = $('#testimonial-track');
    if(!track) return;
    try{
      const res = await fetch('/assets/content/testimonials.json');
      if(!res.ok) return;
      const items = await res.json();
      if(Array.isArray(items)){
        track.innerHTML = '';
        items.forEach(t=>{
            let el = document.createElement('article');
          el.className = 'testimonial';
          el.innerHTML = `
            <p>“${t.quote}”</p>
              <div class="by">${t.by}, ${t.role} — <img src="${t.logo}" alt="${t.company} logo" height="16" loading="lazy" style="vertical-align:middle"/></div>
          `;
          track.appendChild(el);
        });
      }
    }catch(e){/* ignore */}
  })();

  // Calendly modal
  function openCalendly(){
    if(window.Calendly){
      // Replace with your actual Calendly URL in README instructions
      Calendly.initPopupWidget({url:'https://calendly.com/your-org/free-consult'});
    }
  }
  $$('[data-action="open-calendly"]').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      e.preventDefault();
      openCalendly();
      gtagCta(btn.getAttribute('aria-label')||'Schedule my free consult');
    })
  });

  // GA4 helpers
  function gtagCta(label){
    if(window.gtag){
      window.gtag('event', 'cta_click', {label});
    }
  }
  function gtagSubmit(){
    if(window.gtag){
      window.gtag('event', 'contact_submit');
    }
  }
  window.__mm_gtagCta = gtagCta;

  // Contact form handling
  const form = $('#contact-form');
  if(form){
    form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const fd = new FormData(form);
      // Honeypot
      if(fd.get('website')) return; // bot

      // Client validation
      const name = fd.get('name')?.toString().trim();
      const email = fd.get('email')?.toString().trim();
      const errors = {};
      if(!name) errors.name = 'Name is required';
      if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Valid email required';
      $$('.error').forEach(el=>el.textContent='');
      if(Object.keys(errors).length){
        for(const k in errors){
          const el = $(`.error-${k}`);
          if(el) el.textContent = errors[k];
        }
        return;
      }

      // Submit to our static serverless endpoint (Netlify/Vercel examples in README)
      const payload = Object.fromEntries(fd.entries());
      try{
        const res = await fetch('/api/contact', {
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body: JSON.stringify(payload)
        });
        if(!res.ok) throw new Error('Network');
        const msg = $('#form-success');
        if(msg){
          msg.textContent = 'Thanks! We received your request. Our team will contact you within 48 hours.';
          msg.classList.remove('hidden');
        }
        form.reset();
        gtagSubmit();
      }catch(err){
        const gen = $('.error-general');
        if(gen) gen.textContent = 'Something went wrong. Please try again or email hello@mintmelon.com';
      }
    });
  }

  // Accordions for long lists (mobile)
  function makeAccordion(section){
    const h2 = section.querySelector('h2');
    if(!h2) return;
    h2.tabIndex = 0;
    const content = Array.from(section.children).filter(c=>c!==h2);
    const wrapper = document.createElement('div');
    content.forEach(c=>wrapper.appendChild(c));
    wrapper.style.transition = 'height .25s ease';
    section.appendChild(wrapper);
    function toggle(){
      const collapsed = section.getAttribute('data-collapsed')==='true';
      if(collapsed){
        wrapper.style.height = wrapper.scrollHeight+'px';
        section.setAttribute('data-collapsed','false');
      }else{
        wrapper.style.height = '0px';
        section.setAttribute('data-collapsed','true');
      }
    }
    h2.addEventListener('click', ()=>{ if(window.matchMedia('(max-width: 700px)').matches) toggle(); });
    h2.addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); toggle(); }});
    if(window.matchMedia('(max-width: 700px)').matches){
      wrapper.style.overflow='hidden';
      wrapper.style.height='0px';
      section.setAttribute('data-collapsed','true');
    }
  }
  $$('.section[data-accordion="true"]').forEach(makeAccordion);

  // Make vertical cards fully clickable (open in new tab with noopener)
  $$('.card[data-href]').forEach(card=>{
    const url = card.getAttribute('data-href');
    if(!url) return;
    card.classList.add('clickable');
    if(!card.hasAttribute('tabindex')) card.tabIndex = 0;
    if(!card.hasAttribute('role')) card.setAttribute('role','link');
    const label = card.getAttribute('aria-labelledby') ? (document.getElementById(card.getAttribute('aria-labelledby'))?.textContent || 'Card') : 'Card';
    function open(){
      const a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      document.body.appendChild(a); a.click(); a.remove();
      gtagCta('Vertical card: '+label);
    }
    card.addEventListener('click', (e)=>{ if(e.target.closest('a')) return; open(); });
    card.addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); open(); }});
  });

  // Lightweight image fallback: if any image with data-fallback fails, swap src
  document.addEventListener('error', (e)=>{
    const t = e.target;
    if(t && t.tagName === 'IMG' && t.dataset && t.dataset.fallback){
      if(t.src !== t.dataset.fallback){
        t.src = t.dataset.fallback;
      }
    }
  }, true);
})();
