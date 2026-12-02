/* Busca local com teclado e toque. Os selects originais guardam os valores
   usados no salvamento; a lista mostra mais opções conforme a rolagem. */
(() => {
  'use strict';
  const instances=new WeakMap();
  let active=null, sequence=0, languageOptions;
  const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
  function filterOptions(options,query) {
    const term=normalize(query);
    if (!term) return options;
    return options.filter(option=>normalize(option.label).startsWith(term)
      || (option.aliases||[]).some(alias=>(term.length>=2||normalize(alias).length>3)&&normalize(alias).startsWith(term)));
  }
  function optionsFor(select) {
    if (select.dataset.searchable==='languages') {
      if (!languageOptions) languageOptions=(window.LanguageCatalog?.languages||[]).map(language=>({value:language.name,label:language.name,aliases:language.aliases}));
      return languageOptions;
    }
    return Array.from(select.options).filter(option=>option.value).map(option=>({value:option.value,label:option.textContent,aliases:[option.value]}));
  }
  function labelFor(select) {
    const label=select.closest('label');
    if (!label) return 'Selecionar opção';
    const copy=label.cloneNode(true);
    copy.querySelectorAll('select,input,.search-select').forEach(element=>element.remove());
    return copy.textContent.trim();
  }
  function enhance(select) {
    if (instances.has(select)) { refresh(select); return; }
    const uid=`search-select-${++sequence}`;
    const wrapper=document.createElement('div');
    wrapper.className='search-select';
    wrapper.innerHTML=`<input id="${uid}" type="text" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="false" aria-controls="${uid}-list" autocomplete="off" spellcheck="false"><button class="search-select-toggle" type="button" tabindex="-1"><span aria-hidden="true">⌄</span></button><div class="search-select-panel" hidden><p class="search-select-status" id="${uid}-status" role="status" aria-live="polite"></p><ul id="${uid}-list" role="listbox"></ul></div>`;
    const input=wrapper.querySelector('input'), toggle=wrapper.querySelector('button');
    const panel=wrapper.querySelector('.search-select-panel'), status=wrapper.querySelector('.search-select-status'), list=wrapper.querySelector('ul');
    const instance={select,wrapper,input,toggle,panel,list,status,open:false,options:[],rendered:0,index:-1};
    instances.set(select,instance);select.hidden=true;select.insertAdjacentElement('afterend',wrapper);
    const label=select.closest('label');if(label)label.htmlFor=input.id;
    input.setAttribute('aria-describedby',[select.getAttribute('aria-describedby'),status.id].filter(Boolean).join(' '));
    function selectedLabel() { return select.value?select.selectedOptions[0]?.textContent||select.value:''; }
    function close() {
      instance.open=false;panel.hidden=true;input.setAttribute('aria-expanded','false');
      input.removeAttribute('aria-activedescendant');input.value=selectedLabel();
      if(active===instance)active=null;
    }
    instance.close=close;
    function appendOptions() {
      const end=Math.min(instance.rendered+100,instance.options.length);let html='';
      for(let index=instance.rendered;index<end;index++)html+=`<li id="${uid}-option-${index}" role="option" aria-selected="false" data-search-index="${index}">${escape(instance.options[index].label)}</li>`;
      list.insertAdjacentHTML('beforeend',html);instance.rendered=end;
    }
    function show(query) {
      if(select.disabled)return;
      if(active&&active!==instance)active.close();active=instance;instance.open=true;
      instance.options=filterOptions(optionsFor(select),query);instance.rendered=0;instance.index=-1;list.innerHTML='';list.scrollTop=0;
      input.removeAttribute('aria-activedescendant');appendOptions();
      const count=instance.options.length;
      status.textContent=count?`${count} ${count===1?'opção encontrada':'opções encontradas'}.`:'Nenhuma opção encontrada. Tente outras letras.';
      panel.hidden=false;input.setAttribute('aria-expanded','true');
      const bounds=input.getBoundingClientRect();
      wrapper.classList.toggle('search-select-above',window.innerHeight-bounds.bottom<220&&bounds.top>250);
    }
    function choose(index) {
      const option=instance.options[index];if(!option)return;
      if(!Array.from(select.options).some(item=>item.value===option.value))select.add(new Option(option.label,option.value));
      select.value=option.value;close();select.dispatchEvent(new Event('change',{bubbles:true}));
      input.focus();close();
    }
    function move(index) {
      if(!instance.options.length)return;
      instance.index=Math.max(0,Math.min(index,instance.options.length-1));
      while(instance.rendered<=instance.index)appendOptions();
      list.querySelector('[aria-selected="true"]')?.setAttribute('aria-selected','false');
      const option=list.querySelector(`[data-search-index="${instance.index}"]`);
      option.setAttribute('aria-selected','true');input.setAttribute('aria-activedescendant',option.id);option.scrollIntoView({block:'nearest'});
    }
    input.addEventListener('focus',()=>{show('');input.select();});
    input.addEventListener('click',()=>{if(!instance.open)show('');});
    input.addEventListener('input',()=>{
      const query=input.value;
      if(!query&&select.value){select.value='';select.dispatchEvent(new Event('change',{bubbles:true}));}
      show(query);
    });
    input.addEventListener('keydown',event=>{
      if(event.key==='ArrowDown'||event.key==='ArrowUp'){
        event.preventDefault();if(!instance.open)show('');
        move(instance.index<0?(event.key==='ArrowDown'?0:instance.options.length-1):instance.index+(event.key==='ArrowDown'?1:-1));
      }else if(event.key==='Enter'&&instance.open){event.preventDefault();choose(instance.index<0?0:instance.index);
      }else if(event.key==='Escape'&&instance.open){event.preventDefault();close();
      }else if(event.key==='Tab'&&instance.open)close();
    });
    input.addEventListener('blur',()=>window.setTimeout(()=>{if(!wrapper.contains(document.activeElement))close();},0));
    toggle.addEventListener('pointerdown',event=>event.preventDefault());
    toggle.addEventListener('click',()=>{if(instance.open)close();else{input.focus();show('');}});
    list.addEventListener('pointerdown',event=>{const option=event.target.closest('[data-search-index]');if(option){event.preventDefault();choose(Number(option.dataset.searchIndex));}});
    list.addEventListener('scroll',()=>{if(list.scrollTop+list.clientHeight>=list.scrollHeight-40)appendOptions();});
    refresh(select);
  }
  function refresh(select) {
    const instance=instances.get(select);if(!instance)return;
    const label=labelFor(select);
    instance.input.setAttribute('aria-label',label);instance.toggle.setAttribute('aria-label',`Mostrar opções de ${label}`);
    instance.input.placeholder=select.disabled?select.options[0]?.textContent:select.dataset.placeholder||select.options[0]?.textContent||'Digite para buscar';
    instance.input.disabled=select.disabled;instance.toggle.disabled=select.disabled;
    instance.input.value=select.value?select.selectedOptions[0]?.textContent||select.value:'';
    if(instance.open)instance.close();
  }
  function enhanceWithin(root) {
    if(active&&!active.select.isConnected)active.close();
    root.querySelectorAll('select[data-searchable]').forEach(enhance);
  }
  function refreshWithin(root) { root.querySelectorAll('select[data-searchable]').forEach(refresh); }
  document.addEventListener('pointerdown',event=>{if(active&&!active.wrapper.contains(event.target))active.close();});
  window.SearchSelect=Object.freeze({enhanceWithin,refreshWithin,refresh,filterOptions});
})();
