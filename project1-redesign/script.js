(function(){
  // mobile menu
  const burger=document.querySelector('.burger');
  const nav=document.querySelector('.nav');
  if(burger&&nav){burger.addEventListener('click',()=>{const o=nav.classList.toggle('open');burger.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);});}

  // reveal on scroll
  const revealEls=document.querySelectorAll('.reveal');
  if(revealEls.length){
    if('IntersectionObserver' in window){
      const io=new IntersectionObserver((entries)=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
      revealEls.forEach(el=>io.observe(el));
    } else revealEls.forEach(el=>el.classList.add('in'));
  }

  // works filter
  const filters=document.querySelectorAll('.filter');
  const works=document.querySelectorAll('.work[data-cat]');
  if(filters.length&&works.length){
    filters.forEach(btn=>btn.addEventListener('click',()=>{
      filters.forEach(b=>b.classList.remove('active'));btn.classList.add('active');
      const f=btn.dataset.filter;
      works.forEach(w=>{const show=f==='all'||w.dataset.cat.split(' ').includes(f);w.classList.toggle('hidden',!show);if(show){w.classList.remove('in');void w.offsetWidth;w.classList.add('in');}});
    }));
  }

  // simple form
  document.querySelectorAll('form[data-ok]').forEach(form=>{
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const box=form.querySelector('.form-ok');
      if(box){box.classList.add('show');box.textContent=form.dataset.ok||'Заявка отправлена. Свяжемся в течение рабочего дня.';}
      form.reset();
    });
  });

  // calculator
  const calc=document.querySelector('[data-calc]');
  if(calc){
    const scenes=calc.querySelector('#scenes');
    const category=calc.querySelector('#category');
    const product=calc.querySelector('#product');
    const scenesOut=calc.querySelector('#scenesVal');
    const totalOut=calc.querySelector('#calcTotal');
    const breakOut=calc.querySelector('#calcBreak');
    const summary=calc.querySelector('#calcSummary');
    const fmt=n=>new Intl.NumberFormat('ru-RU').format(n)+' \u20BD';
    const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c;
    const update=()=>{
      const n=Math.max(1,Math.min(6,Number(scenes.value)||1));
      scenesOut.textContent=n+' '+plural(n,'сюжет','сюжета','сюжетов');
      const rate=n>=6?27000:n>=3?28800:32000;
      const full=n*32000;
      const base=n*rate;
      const save=full-base;
      let mult=1,catLabel='Напиток';
      if(category.value==='dessert'){mult=1.08;catLabel='Десерт';}
      if(category.value==='bakery'){mult=1.05;catLabel='Выпечка';}
      if(category.value==='network'){mult=1.15;catLabel='Сеть / несколько точек';}
      const subtotal=Math.round(base*mult);
      const total=subtotal;
      totalOut.textContent=fmt(total);
      const rows=[];
      rows.push('<li><span>Сюжеты: '+n+' × 32 000 \u20BD</span><b>'+fmt(full)+'</b></li>');
      if(save>0) rows.push('<li class="save"><span>Пакетная скидка (уже в цене)</span><b>\u2212'+fmt(save)+'</b></li>');
      if(mult>1) rows.push('<li><span>Категория: '+catLabel+' (коэфф. '+mult.toLocaleString('ru-RU')+')</span><b>+'+fmt(subtotal-base)+'</b></li>');
      rows.push('<li><span>Форматы 9:16, 1:1, 16:9</span><b>включены</b></li>');
      rows.push('<li><span>Два раунда правок</span><b>включены</b></li>');
      breakOut.innerHTML=rows.join('');
      const name=(product.value||'ваш продукт').trim();
      summary.textContent='Бриф: «'+name+'» · '+catLabel+' · '+n+' '+plural(n,'сюжет','сюжета','сюжетов')+' · '+fmt(total);
    };
    ['input','change'].forEach(ev=>calc.addEventListener(ev,update));
    update();
  }

  // plan buttons -> preselect package in brief form
  document.querySelectorAll('[data-plan]').forEach(link=>{
    link.addEventListener('click',()=>{
      const sel=document.querySelector('#b-plan');
      if(sel){sel.value=link.dataset.plan;}
    });
  });
})();
