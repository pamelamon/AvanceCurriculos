(() => {
  'use strict';
  const M = window.CurriculoTemplates;
  const $ = selector => document.querySelector(selector);
  const form = $('#editor-form');
  const status = $('#app-status');
  const autosaveStatus = $('#autosave-status');
  const dialog = $('#preview-dialog');
  const libraryDialog = $('#library-dialog');
  const deleteDialog = $('#delete-resume-dialog');
  const storageKey = `curriculo-criador:v1:${window.location.pathname}`;
  const steps = ['personal','experience','education','skills','design'];
  const groupNames = { experience:'Experiência', education:'Formação', courses:'Curso', languages:'Idioma' };
  const blankGroups = { experience:{role:'',company:'',period:'',activities:'',startMonth:'',startYear:'',endMonth:'',endYear:'',isCurrent:false}, education:{course:'',institution:'',status:'Em andamento',period:'',details:'',kind:'Outra formação',schoolYear:'',completionYear:''}, courses:{name:'',institution:'',duration:'',status:'Concluído'}, languages:{name:'',level:'',institution:'',year:''} };
  let library = { version:1, activeId:'', resumes:[] };
  let data;
  let renderTimer;
  let photoRequest = 0;
  let activeStep = 'personal';
  let exporting = false;
  let pendingDeleteId = '';
  let hasUnsavedChanges = false;
  const id = () => window.crypto?.randomUUID?.() || `cv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
  const e = M.escape;

  function message(text, error = false) { status.textContent = text; status.classList.toggle('is-error',error); }
  function savedStatus() {
    const savedAt=Date.parse(library.updatedAt);
    autosaveStatus.textContent=Number.isFinite(savedAt)
      ? `Salvo automaticamente em ${new Date(savedAt).toLocaleString('pt-BR')}, neste navegador.`
      : 'Cada alteração será salva automaticamente neste navegador.';
    autosaveStatus.classList.remove('is-error');
  }
  function save(announce = true) {
    try {
      const updatedAt=new Date().toISOString();
      window.localStorage.setItem(storageKey,JSON.stringify({...library,updatedAt}));
      library.updatedAt=updatedAt;
      hasUnsavedChanges=false;
      savedStatus();
      if (announce) message('Alterações salvas neste navegador. O arquivo e o PDF usarão a versão atual.');
      return true;
    } catch {
      hasUnsavedChanges=true;
      autosaveStatus.textContent='Há alterações não salvas. Não feche a página; baixe seu currículo para guardar uma cópia.';
      autosaveStatus.classList.add('is-error');
      message('Não foi possível guardar neste navegador. Baixe seu currículo antes de fechar a página.',true);
      return false;
    }
  }
  function legacyResume() {
    try {
      const old = JSON.parse(window.localStorage.getItem(`curriculo-editor:v1:${window.location.pathname}`));
      if (old?.version !== 1 || !old.fields) return null;
      const text = key => { const template = document.createElement('template'); template.innerHTML = typeof old.fields[key] === 'string' ? old.fields[key] : ''; template.content.querySelectorAll('.name-period').forEach(element=>element.remove()); return [...template.content.childNodes].map(node=>node.textContent||'').join('').trim(); };
      const migrated = M.empty(id());
      migrated.personal = { ...migrated.personal, name:text('texto-1'),role:text('texto-2'),email:text('texto-10'),phone:text('texto-12').replace(/↗/g,'').trim(),city:text('texto-14'),summary:[text('texto-42'),text('texto-43')].filter(Boolean).join('\n\n'),photo:M.photo(old.photo) };
      const meta = text('texto-56').split(/\s*·\s*/);
      if (text('texto-55') || meta.join('')) migrated.experience.push({role:text('texto-55'),company:meta[0]||'',period:meta.slice(1).join(' · '),activities:[57,58,59,60].map(number=>text(`texto-${number}`)).filter(Boolean).join('\n')});
      for (const keys of [[46,48,47,49],[50,52,51,53]]) if (text(`texto-${keys[0]}`)) migrated.education.push({course:text(`texto-${keys[0]}`),institution:text(`texto-${keys[1]}`),status:text(`texto-${keys[2]}`),period:'',details:text(`texto-${keys[3]}`)});
      for (const keys of [[64,65,66],[67,68,69]]) if (text(`texto-${keys[0]}`)) { const detail=text(`texto-${keys[1]}`).split(/\s*·\s*/); migrated.courses.push({name:text(`texto-${keys[0]}`),institution:detail[0]||'',duration:detail.slice(1).join(' · '),status:text(`texto-${keys[2]}`)}); }
      migrated.technical = [[18,19],[20,21],[22,23],[24,25]].map(keys=>({name:text(`texto-${keys[0]}`),level:text(`texto-${keys[1]}`)})).filter(item=>item.name);
      migrated.personalSkillsText = [28,29,30,31,32,33].map(number=>text(`texto-${number}`)).filter(Boolean).join('\n');
      delete migrated.competenciesText;
      migrated.languages = [[36,37],[38,39]].map(keys=>({name:text(`texto-${keys[0]}`),level:text(`texto-${keys[1]}`)})).filter(item=>item.name);
      return M.normalize(migrated,migrated.id);
    } catch { return null; }
  }
  function load() {
    let recovered = false;
    let hasStoredLibrary = false;
    try {
      const stored = JSON.parse(window.localStorage.getItem(storageKey));
      if (stored?.version===1 && Array.isArray(stored.resumes)) {
        hasStoredLibrary = true;
        library.resumes = stored.resumes.map(item=>M.normalize(item,id()));
        library.activeId = stored.activeId;
        if (typeof stored.updatedAt==='string' && Number.isFinite(Date.parse(stored.updatedAt))) library.updatedAt=stored.updatedAt;
      }
    } catch { /* O preenchimento continua disponível sem armazenamento. */ }
    // Uma lista salva vazia indica que a pessoa excluiu todos os currículos.
    // Não importe novamente o editor antigo nesse caso.
    if (!library.resumes.length && !hasStoredLibrary) {
      const migrated = legacyResume();
      library.resumes.push(migrated || M.empty(id()));
      library.activeId = library.resumes[0].id;
      recovered = Boolean(migrated);
      hasUnsavedChanges = true;
    }
    data = library.resumes.find(item=>item.id===library.activeId) || library.resumes[0] || M.empty(id());
    library.activeId = library.resumes.length ? data.id : '';
    const requested = new URLSearchParams(window.location.search).get('modelo');
    if (M.templates.some(template=>template.id===requested) && data.theme.template!==requested) {
      data.theme.template=requested;
      if (library.resumes.length) hasUnsavedChanges=true;
    }
    if (recovered) message('Recuperamos os textos do seu currículo anterior. Confira seus dados no formulário.');
  }
  function picker() {
    $('#resume-picker').innerHTML = library.resumes.length ? library.resumes.map((resume,index)=>`<option value="${e(resume.id)}"${resume.id===data.id?' selected':''}>${e(resumeLabel(resume,index))}</option>`).join('') : '<option value="">Nenhum currículo salvo</option>';
    $('#resume-picker').disabled = !library.resumes.length;
    if (libraryDialog.open) renderLibrary();
  }
  function resumeLabel(resume,index) {
    return resume.personal.name.trim() || `Currículo sem nome ${index+1}`;
  }
  function renderLibrary() {
    const count=library.resumes.length;
    $('#library-count').textContent=`${count} ${count===1?'currículo salvo':'currículos salvos'}`;
    $('#library-empty').hidden=Boolean(count);
    $('#resume-library').innerHTML=library.resumes.map((resume,index)=>{
      const label=resumeLabel(resume,index);
      const active=resume.id===data.id;
      return `<li class="library-item"><div class="library-item-info"><h3>${e(label)}</h3>${active?'<span class="library-active">Em edição</span>':''}</div><div class="library-item-actions"><button class="button" type="button" data-open-resume="${e(resume.id)}" aria-label="Abrir ${e(label)}">Abrir</button><button class="button button-danger-outline" type="button" data-delete-resume="${e(resume.id)}" aria-label="Excluir ${e(label)}">Excluir</button></div></li>`;
    }).join('');
  }
  function requestDelete(resumeId) {
    const index=library.resumes.findIndex(resume=>resume.id===resumeId);
    if (index<0) return;
    pendingDeleteId=resumeId;
    $('#delete-resume-name').textContent=resumeLabel(library.resumes[index],index);
    $('#delete-resume-error').hidden=true;
    deleteDialog.showModal();
  }
  function deleteResume() {
    const index=library.resumes.findIndex(resume=>resume.id===pendingDeleteId);
    if (index<0) { deleteDialog.close(); return; }
    if (exporting) {
      $('#delete-resume-error').textContent='Aguarde a exportação terminar antes de excluir o currículo.';
      $('#delete-resume-error').hidden=false;
      return;
    }
    const label=resumeLabel(library.resumes[index],index);
    const previousLibrary=library;
    const previouslyUnsaved=hasUnsavedChanges;
    const remaining=library.resumes.filter(resume=>resume.id!==pendingDeleteId);
    const deletingActive=data.id===pendingDeleteId;
    const next=deletingActive ? remaining[Math.min(index,remaining.length-1)] : data;
    library={...library,resumes:remaining,activeId:next?.id || ''};
    // Confirme a gravação antes de mudar o formulário. Se o navegador recusar,
    // restaure a biblioteca para não anunciar uma exclusão que não foi salva.
    if (!save(false)) {
      library=previousLibrary;
      hasUnsavedChanges=previouslyUnsaved;
      if (!previouslyUnsaved) savedStatus();
      $('#delete-resume-error').textContent='Não foi possível salvar a exclusão neste navegador. Seu currículo foi mantido. Tente novamente.';
      $('#delete-resume-error').hidden=false;
      return;
    }
    if (deletingActive) {
      data=next || M.empty(id());
      photoRequest++;
      fillForm(); setStep('personal',false,false); renderPreview();
    } else picker();
    deleteDialog.close();
    $('#library-title').focus();
    message(remaining.length ? `Currículo “${label}” excluído. Os demais foram mantidos.` : 'O último currículo foi excluído. O formulário está vazio para um novo preenchimento.');
  }
  function setStep(step, focus = false, scroll = true) {
    if (!steps.includes(step)) return;
    activeStep=step;
    for (const tab of document.querySelectorAll('[data-step]')) { const selected=tab.dataset.step===step; tab.setAttribute('aria-selected',String(selected)); tab.tabIndex=selected?0:-1; }
    for (const panel of document.querySelectorAll('[data-panel], .form-panel')) panel.hidden=panel.id!==`panel-${step}`;
    if (focus) document.querySelector(`[data-step="${step}"]`).focus();
    if (scroll) $('.editor-panel').scrollIntoView?.({behavior:'auto',block:'start'});
  }
  function get(path) { return path.split('.').reduce((object,key)=>object?.[key],data) ?? ''; }
  function bind(path,value) {
    if (!/^(personal\.(name|birthDate|email|phone|mobile|landline|messagePhone|messageContact|city|state|municipality|neighborhood)|competenciesText|(experience|education|courses|languages)\.\d+\.(role|company|period|activities|course|institution|status|details|name|duration|level)|experience\.\d+\.(startMonth|startYear|endMonth|endYear|isCurrent)|education\.\d+\.(kind|schoolYear|completionYear)|languages\.\d+\.year)$/.test(path)) return false;
    if (path==='personal.state' && value && !window.BrazilLocations?.states.some(state=>state.uf===value)) return false;
    if (path==='personal.municipality' && value && !window.BrazilLocations?.states.find(state=>state.uf===data.personal.state)?.cities.includes(value)) return false;
    const keys=path.split('.'); let parent=data;
    for (const key of keys.slice(0,-1)) { if (!Object.prototype.hasOwnProperty.call(parent,key)) return false; parent=parent[key]; }
    const key=keys.at(-1);
    if (!parent || !Object.prototype.hasOwnProperty.call(parent,key) || parent[key]===value) return false;
    parent[key]=value;
    if (path==='personal.state') {
      data.personal.municipality='';
      data.personal.city='';
      data.personal.city=M.locationCity(data.personal);
      syncLocation();
    }
    if (path==='personal.municipality') {
      data.personal.city=M.locationCity(data.personal);
      syncLocation();
    }
    if (/^experience\.\d+\.(startMonth|startYear|endMonth|endYear|isCurrent)$/.test(path)) syncExperiencePeriod(Number(keys[1]));
    if (/^education\.\d+\.(kind|status)$/.test(path)) syncEducation(Number(keys[1]));
    return true;
  }
  const input = (label,path,value,placeholder='') => `<label class="field">${label}<input data-bind="${path}" value="${e(value)}" placeholder="${placeholder}" maxlength="500"></label>`;
  const textarea = (label,path,value,placeholder='') => `<label class="field">${label}<textarea data-bind="${path}" rows="4" maxlength="6000" placeholder="${placeholder}">${e(value)}</textarea></label>`;
  function select(label,path,value,options) {
    const choices=options.includes(value)?options:[value,...options];
    return `<label class="field">${label}<select data-bind="${path}">${choices.map(option=>`<option value="${e(option)}"${option===value?' selected':''}>${e(option||'Selecione')}</option>`).join('')}</select></label>`;
  }
  function educationFields(entry,index) {
    const path=`education.${index}`;
    const school=entry.kind==='Ensino médio';
    const concluded=entry.status==='Concluído';
    const interrupted=entry.status==='Interrompido';
    const thisYear=Number(M.today().slice(0,4));
    const years=Array.from({length:thisYear+9-1900},(_,offset)=>String(thisYear+8-offset));
    if (entry.completionYear&&!years.includes(entry.completionYear)) years.push(entry.completionYear);
    const yearLabel=concluded?'Ano de conclusão':'Previsão de conclusão (ano)';
    return select('Tipo de formação',`${path}.kind`,entry.kind,['Ensino médio','Outra formação'])
      +`<p class="field-hint" data-school-hint="${index}"${school?'':' hidden'}>Para quem estuda ou já estudou no ensino médio. Preencha somente os dados básicos da escola.</p>`
      +`<div data-other-course="${index}"${school?' hidden':''}>${input('Curso ou formação',`${path}.course`,entry.course,'Nome do curso')}</div>`
      +`<label class="field"><span data-school-label="${index}">${school?'Nome da escola':'Instituição de ensino'}</span><input data-bind="${path}.institution" value="${e(entry.institution)}" placeholder="${school?'Nome da sua escola':'Universidade, escola ou instituição'}" maxlength="500"></label>`
      +select('Situação dos estudos',`${path}.status`,entry.status,['Em andamento','Concluído','Interrompido'])
      +`<div data-school-fields="${index}"${school?'':' hidden'}><div data-school-grade="${index}"${concluded?' hidden':''}>${select('Série / ano',`${path}.schoolYear`,entry.schoolYear,['','1º ano','2º ano','3º ano','4º ano (curso integrado)'])}</div><div data-school-completion="${index}"${interrupted?' hidden':''}>${select(`<span data-school-year-label="${index}">${yearLabel}</span>`,`${path}.completionYear`,entry.completionYear,['',...years])}</div></div>`
      +`<div data-other-details="${index}"${school?' hidden':''}>${input('Período ou conclusão',`${path}.period`,entry.period,'Ex.: Conclusão prevista para 2028')}${input('Detalhes',`${path}.details`,entry.details,'Ex.: Bacharelado, curso técnico ou profissionalizante')}</div>`;
  }
  function syncEducation(index) {
    const entry=data.education[index];
    if (!entry) return;
    const school=entry.kind==='Ensino médio';
    const visibility={ 'school-hint':!school,'school-fields':!school,'other-course':school,'other-details':school,'school-grade':entry.status==='Concluído','school-completion':entry.status==='Interrompido' };
    for (const [name,hidden] of Object.entries(visibility)) {
      const element=$(`[data-${name}="${index}"]`);
      if (element) element.hidden=hidden;
    }
    const label=$(`[data-school-label="${index}"]`);
    if (label) label.textContent=school?'Nome da escola':'Instituição de ensino';
    const institution=$(`[data-bind="education.${index}.institution"]`);
    if (institution) institution.placeholder=school?'Nome da sua escola':'Universidade, escola ou instituição';
    const yearLabel=$(`[data-school-year-label="${index}"]`);
    if (yearLabel) yearLabel.textContent=entry.status==='Concluído'?'Ano de conclusão':'Previsão de conclusão (ano)';
  }
  function experienceDates(entry,index) {
    const path=`experience.${index}`;
    const thisYear=Number(M.today().slice(0,4));
    const years=Array.from({length:thisYear-1899},(_,offset)=>String(thisYear-offset));
    for (const year of [entry.startYear,entry.endYear]) if (year&&!years.includes(year)) years.push(year);
    years.sort((a,b)=>Number(b)-Number(a));
    const months=M.experienceMonths.map((label,index)=>[String(index+1).padStart(2,'0'),label]);
    const dateSelect=(label,key,options,placeholder)=>`<label class="field">${label}<select data-bind="${path}.${key}"><option value="">${placeholder}</option>${options.map(([value,text])=>`<option value="${e(value)}"${entry[key]===value?' selected':''}>${e(text)}</option>`).join('')}</select></label>`;
    const monthSelect=(label,key)=>dateSelect(label,key,months,'Mês');
    const yearSelect=(label,key)=>dateSelect(label,key,years.map(year=>[year,year]),'Ano');
    const hasDates=[entry.startMonth,entry.startYear,entry.endMonth,entry.endYear,entry.isCurrent].some(Boolean);
    const error=M.experienceDateError(entry);
    return `<fieldset class="experience-dates"><legend>Período da experiência</legend>${!hasDates&&entry.period?`<p class="field-hint" id="experience-legacy-${index}">Período anterior: <span>${e(entry.period)}</span>. Selecione as datas abaixo para substituí-lo.</p>`:''}<div class="field-row">${monthSelect('Mês de início','startMonth')}${yearSelect('Ano de início','startYear')}</div><label class="current-job"><input type="checkbox" data-bind="${path}.isCurrent"${entry.isCurrent?' checked':''}> Trabalho atualmente aqui</label><div class="field-row" data-period-end="${index}"${entry.isCurrent?' hidden':''}>${monthSelect('Mês de término','endMonth')}${yearSelect('Ano de término','endYear')}</div><p class="period-error" id="experience-period-error-${index}" role="status"${error?'':' hidden'}>${e(error)}</p></fieldset>`;
  }
  function syncExperiencePeriod(index) {
    const entry=data.experience[index];
    if (!entry) return;
    entry.period=M.experiencePeriod(entry);
    const end=$(`[data-period-end="${index}"]`);
    if (end) {
      end.hidden=entry.isCurrent;
      for (const field of end.querySelectorAll('select')) field.disabled=entry.isCurrent;
    }
    const legacy=$(`#experience-legacy-${index}`);
    if (legacy) legacy.hidden=true;
    const error=$(`#experience-period-error-${index}`);
    if (error) { error.textContent=M.experienceDateError(entry); error.hidden=!error.textContent; }
  }
  function renderLists() {
    for (const [group,title] of Object.entries(groupNames)) {
      const list=$(`#${group}-list`);
      list.innerHTML=data[group].length?data[group].map((entry,index)=>{
        const path=`${group}.${index}`;
        let fields='';
        if (group==='experience') fields=input('Cargo ou função',`${path}.role`,entry.role,'Qual função você exerceu?')+input('Empresa ou organização',`${path}.company`,entry.company,'Nome da organização')+experienceDates(entry,index)+textarea('Atividades e resultados',`${path}.activities`,entry.activities,'Uma atividade por linha.');
        if (group==='education') fields=educationFields(entry,index);
        if (group==='courses') fields=input('Nome do curso',`${path}.name`,entry.name,'Qualificação ou curso complementar')+input('Instituição',`${path}.institution`,entry.institution,'Onde você fez o curso?')+input('Carga horária',`${path}.duration`,entry.duration,'Ex.: 40 horas')+select('Situação',`${path}.status`,entry.status,['Concluído','Em andamento']);
        if (group==='languages') {
          const thisYear=Number(M.today().slice(0,4));
          const years=Array.from({length:thisYear-1899},(_,offset)=>String(thisYear-offset));
          fields=`<label class="field">Idioma<select data-bind="${path}.name" data-searchable="languages" data-placeholder="Digite para buscar um idioma"><option value="">Selecione o idioma</option>${entry.name?`<option value="${e(entry.name)}" selected>${e(entry.name)}</option>`:''}</select></label>`
            +select('Nível',`${path}.level`,entry.level,['','Nativo','Fluente','Avançado','Intermediário','Básico'])
            +input('Onde cursou (opcional)',`${path}.institution`,entry.institution,'Escola, instituição ou plataforma do curso')
            +select('Ano do curso (opcional)',`${path}.year`,entry.year,['',...years]);
        }
        return `<div class="entry-card"><div class="entry-head"><strong>${title}</strong><button class="remove-entry" type="button" data-remove="${group}" data-index="${index}" aria-label="Remover ${title.toLowerCase()} ${index+1}">Remover</button></div>${fields}</div>`;
      }).join(''):`<p class="empty-form">Nenhum item adicionado. Use o botão abaixo para começar.</p>`;
    }
    window.SearchSelect?.enhanceWithin(form);
  }
  function syncPhoto() {
    const hasPhoto=Boolean(data.personal.photo);
    const image=$('#personal-photo-image');
    image.hidden=!hasPhoto;
    if (hasPhoto) image.src=data.personal.photo; else image.removeAttribute('src');
    $('#personal-photo-initials').textContent=M.initials(data.personal.name);
    $('#personal-photo-initials').hidden=hasPhoto;
    $('.photo-slot .photo-upload').hidden=hasPhoto;
    $('#personal-photo-actions').hidden=!hasPhoto;
  }
  function syncBirthDate() {
    $('#personal-birth-date').max=M.today();
    const age=M.ageOn(data.personal.birthDate);
    $('#personal-age').value=age===null?'':String(age);
  }
  function design() {
    $('#template-options').innerHTML=M.templates.map(template=>`<button type="button" class="template-card" data-template="${template.id}" aria-pressed="${template.id===data.theme.template}"><span class="mini-resume mini-${template.id}" style="--mini-color:${data.theme.color}" aria-hidden="true"><span class="mini-side"></span><span class="mini-main"><i></i><i></i><i></i><i></i><i></i></span></span><strong>${template.name}</strong><span>${template.description}</span></button>`).join('');
    $('#color-options').innerHTML=M.colors.map(color=>`<button type="button" class="color-swatch" data-color="${color.value}" style="--swatch:${color.value}" aria-label="${color.name}" title="${color.name}" aria-pressed="${color.value===data.theme.color}"></button>`).join('');
    $('#custom-color').value=data.theme.color;
    const template=M.templates.find(item=>item.id===data.theme.template);
    const color=M.colors.find(item=>item.value===data.theme.color);
    $('#preview-caption').textContent=`${template.name} · ${color?.name||'Cor personalizada'}`;
  }
  function fillForm() {
    renderLists();
    syncLocation();
    for (const field of form.querySelectorAll('[data-bind]')) {
      if (field.type==='checkbox') field.checked=get(field.dataset.bind)===true;
      else field.value=get(field.dataset.bind);
    }
    syncPhoto(); syncBirthDate(); design(); picker();
    syncAlternativeContact();
    window.SearchSelect?.refreshWithin(form);
  }
  function syncAlternativeContact() {
    const visible=data.personal.alternativeContactEnabled;
    $('#alternative-contact').hidden=!visible;
    $('#add-alternative-contact').hidden=visible;
  }
  function syncLocation() {
    const states=window.BrazilLocations?.states || [];
    const statePicker=$('#personal-state');
    if (!statePicker.options.length || statePicker.options.length!==states.length+1) {
      statePicker.innerHTML='<option value="">Selecione a UF</option>'+states.map(state=>`<option value="${e(state.uf)}">${e(state.name)} (${state.uf})</option>`).join('');
    }
    statePicker.value=data.personal.state;
    const state=states.find(item=>item.uf===data.personal.state);
    const cityPicker=$('#personal-municipality');
    const uf=state?.uf || '';
    // A lista muda apenas ao trocar a UF. Escolher uma cidade não recria
    // as opções enquanto o seletor está em uso.
    if (cityPicker.dataset.uf!==uf) {
      cityPicker.innerHTML=`<option value="">${state?`Selecione uma cidade de ${state.uf}`:'Selecione a UF primeiro'}</option>`+(state?.cities || []).map(city=>`<option value="${e(city)}">${e(city)}</option>`).join('');
      cityPicker.dataset.uf=uf;
    }
    cityPicker.disabled=!state;
    cityPicker.value=data.personal.municipality;
    $('#personal-city-label').textContent=state?`Cidade (${state.uf})`:'Cidade';
    $('#location-status').textContent=state
      ? `${state.cities.length} ${state.cities.length===1?'cidade disponível':'cidades disponíveis'} em ${state.name} (${state.uf}).`
      : 'Selecione a UF para ver as cidades daquele estado.';
    const legacy=$('#location-legacy');
    legacy.hidden=!data.personal.city||Boolean(state);
    legacy.textContent=legacy.hidden?'':`Localização anterior preservada: ${data.personal.city}. Selecione a UF e a cidade para atualizá-la.`;
    window.SearchSelect?.refresh(statePicker);
    window.SearchSelect?.refresh(cityPicker);
  }
  function fit(frame) {
    try {
      const doc=frame.contentDocument;
      if (!doc?.body) return;
      M.fitPage(doc);
      const width=frame.parentElement.clientWidth;
      if (!width) return;
      const sheet=doc.querySelector('.resume-sheet');
      const pageWidth=sheet?.offsetWidth||794;
      const height=sheet?.offsetHeight||1122;
      const scale=Math.min(width/pageWidth,1);
      frame.style.height=`${height}px`;
      frame.style.transform=`scale(${scale})`;
      frame.parentElement.style.height=`${height*scale}px`;
    } catch { /* A prévia continua disponível mesmo quando o navegador restringe a medição. */ }
  }
  function renderPreview() {
    window.clearTimeout(renderTimer);
    $('#resume-preview').srcdoc=M.build(data,true);
    if (dialog.open) $('#full-preview').srcdoc=M.build(data,false);
  }
  function changed() {
    hasUnsavedChanges=true;
    // Depois de excluir o último, o formulário só volta à lista ao ser editado.
    if (!library.resumes.some(resume=>resume.id===data.id)) {
      library.resumes.push(data); library.activeId=data.id; picker();
    }
    syncBirthDate();
    // O salvamento é imediato. Somente a atualização visual espera 180 ms.
    const saved=save();
    window.clearTimeout(renderTimer); renderTimer=window.setTimeout(renderPreview,180);
    return saved;
  }
  function fieldChanged(event) {
    const value=event.target.type==='checkbox'?event.target.checked:event.target.value;
    if (!event.target.dataset.bind || !bind(event.target.dataset.bind,value)) return;
    if (event.target.dataset.bind==='personal.name') { syncPhoto(); picker(); }
    changed();
  }
  function checkpoint() {
    // Alguns navegadores preenchem campos automaticamente sem disparar input.
    // Confira também os valores visíveis ao sair do campo ou ocultar a página.
    let captured=false;
    for (const field of form.querySelectorAll('[data-bind]')) {
      if (bind(field.dataset.bind,field.type==='checkbox'?field.checked:field.value)) captured=true;
    }
    if (captured) { syncPhoto(); picker(); changed(); }
    else if (hasUnsavedChanges) save(false);
  }
  function validate() {
    checkpoint();
    if (!data.personal.name.trim()) { setStep('personal'); message('Preencha seu nome completo para visualizar, baixar ou exportar o currículo.',true); $('#full-name').focus(); return false; }
    syncBirthDate();
    if (data.personal.birthDate && M.ageOn(data.personal.birthDate)===null) { setStep('personal'); message('Confira a data de nascimento. Informe uma data válida que não esteja no futuro.',true); $('#personal-birth-date').focus(); return false; }
    const email=$('#personal-email');
    if (data.personal.email && email.validity && !email.validity.valid) { setStep('personal'); message('Confira o endereço de e-mail antes de continuar.',true); email.focus(); email.reportValidity?.(); return false; }
    for (const [key,label,selector] of [['phone','WhatsApp','#personal-phone'],['messagePhone','contato alternativo','#personal-alternative-phone']]) {
      if (key==='messagePhone'&&!data.personal.alternativeContactEnabled) continue;
      const phone=data.personal[key].replace(/\D/g,'');
      if (data.personal[key] && (phone.length<10||phone.length>15)) {
        setStep('personal');
        if (key!=='phone') syncAlternativeContact();
        message(`Confira o ${label}: informe o DDD e o número completo.`,true);
        $(selector).focus();
        return false;
      }
    }
    for (const [index,entry] of data.experience.entries()) {
      const error=M.experienceDateError(entry);
      if (error) {
        setStep('experience');
        message(`Experiência ${index+1}: ${error}`,true);
        $(`[data-bind="experience.${index}.startMonth"]`)?.focus();
        return false;
      }
    }
    return true;
  }
  function view() {
    if (!validate()) return;
    save(false);
    $('#full-preview').srcdoc=M.build(data,false);
    dialog.showModal();
    window.requestAnimationFrame(()=>fit($('#full-preview')));
  }
  async function prepareExport(frame) {
    let timeout, onLoad;
    window.clearTimeout(renderTimer);
    try {
      await new Promise((resolve,reject)=>{
        onLoad=()=>resolve();
        frame.addEventListener('load',onLoad,{once:true});
        timeout=window.setTimeout(()=>reject(new Error('preview-timeout')),10000);
        frame.srcdoc=M.build(data,false);
      });
      const doc=frame.contentDocument;
      if (doc.fonts?.ready) await doc.fonts.ready;
      await Promise.all([...doc.images].map(image=>typeof image.decode==='function'?image.decode().catch(()=>{}):Promise.resolve()));
      M.fitPage(doc);
      fit(frame);
      return doc;
    } finally {
      window.clearTimeout(timeout);
      if (onLoad) frame.removeEventListener('load',onLoad);
    }
  }
  function exportBusy(busy) {
    exporting=busy;
    for (const button of document.querySelectorAll('[data-app-action="download"],[data-app-action="pdf"]')) button.disabled=busy;
  }
  async function download() {
    if (exporting || !validate()) return;
    save(false);
    exportBusy(true);
    try {
      const doc=await prepareExport(dialog.open?$('#full-preview'):$('#resume-preview'));
      const blob=new Blob(['<!DOCTYPE html>'+doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'});
      const url=URL.createObjectURL(blob);
      const anchor=document.createElement('a');
      anchor.href=url;
      const slug=data.personal.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      anchor.download=`curriculo-${slug||'atualizado'}.html`;
      document.body.append(anchor); anchor.click(); anchor.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),30000);
      message('Currículo preparado para baixar, ajustado para uma folha A4 com os textos e a foto atuais.');
    } catch {
      message('Não foi possível preparar o arquivo. Tente baixar o currículo novamente.',true);
    } finally { exportBusy(false); }
  }
  async function pdf() {
    if (exporting || !validate()) return;
    save(false);
    exportBusy(true);
    const frame=dialog.open?$('#full-preview'):$('#resume-preview');
    message('Currículo ajustado para uma folha. Escolha Salvar como PDF, papel A4, escala 100%, margens Padrão e ative Gráficos de fundo.');
    try {
      await prepareExport(frame);
      frame.contentWindow.focus();
      frame.contentWindow.print();
    } catch {
      message('Não foi possível abrir a impressão. Use Visualizar e tente Exportar PDF novamente.',true);
    } finally {
      exportBusy(false);
    }
  }
  document.addEventListener('click',event=>{
    const openResume=event.target.closest('[data-open-resume]');
    if (openResume) {
      checkpoint();
      const selected=library.resumes.find(resume=>resume.id===openResume.dataset.openResume);
      if (selected) {
        data=selected; library.activeId=data.id; photoRequest++;
        fillForm(); libraryDialog.close(); setStep('personal'); changed(); $('#full-name').focus();
      }
      return;
    }
    const deleteButton=event.target.closest('[data-delete-resume]');
    if (deleteButton) { requestDelete(deleteButton.dataset.deleteResume); return; }
    const step=event.target.closest('[data-step], [data-go-step]');
    if (step) { setStep(step.dataset.step||step.dataset.goStep); return; }
    const add=event.target.closest('[data-add]');
    if (add && blankGroups[add.dataset.add]) { const group=add.dataset.add; data[group].push({...blankGroups[group]}); renderLists(); changed(); $(`#${group}-list .entry-card:last-child input:not([hidden])`)?.focus(); return; }
    const remove=event.target.closest('[data-remove]');
    if (remove && blankGroups[remove.dataset.remove]) { data[remove.dataset.remove].splice(Number(remove.dataset.index),1); renderLists(); changed(); return; }
    const template=event.target.closest('[data-template]');
    if (template && M.templates.some(item=>item.id===template.dataset.template)) { data.theme.template=template.dataset.template; design(); changed(); return; }
    const color=event.target.closest('[data-color]');
    if (color && /^#[a-f\d]{6}$/i.test(color.dataset.color)) { data.theme.color=color.dataset.color; design(); changed(); return; }
    const action=event.target.closest('[data-app-action]')?.dataset.appAction;
    if (!action) return;
    if (action==='add-alternative-contact') {
      data.personal.alternativeContactEnabled=true;
      syncAlternativeContact(); changed(); $('#personal-alternative-phone').focus();
    }
    if (action==='remove-alternative-contact') {
      data.personal.alternativeContactEnabled=false;
      data.personal.messagePhone=''; data.personal.messageContact='';
      $('#personal-alternative-phone').value='';
      $('[data-bind="personal.messageContact"]').value='';
      syncAlternativeContact(); changed(); $('#add-alternative-contact').focus();
    }
    if (action==='manage') { renderLibrary(); libraryDialog.showModal(); }
    if (action==='close-library') libraryDialog.close();
    if (action==='cancel-delete') deleteDialog.close();
    if (action==='confirm-delete') deleteResume();
    if (action==='view') view();
    if (action==='download') download();
    if (action==='pdf') pdf();
    if (action==='close-preview') dialog.close();
    if (action==='upload-photo') $('#photo-file').click();
    if (action==='remove-photo') { photoRequest++; data.personal.photo=''; syncPhoto(); changed(); }
    if (action==='new') {
      checkpoint();
      data=M.empty(id()); library.resumes.push(data); library.activeId=data.id; photoRequest++;
      fillForm(); setStep('personal'); const saved=changed(); $('#full-name').focus();
      if (saved) message('Novo currículo criado. Preencha os dados pessoais. Os anteriores continuam no seletor acima.');
    }
  });
  form.addEventListener('submit',event=>{event.preventDefault(); view();});
  deleteDialog.addEventListener('close',()=>{pendingDeleteId='';});
  document.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='p'){event.preventDefault();pdf();}});
  form.addEventListener('input',fieldChanged);
  form.addEventListener('change',fieldChanged);
  form.addEventListener('focusout',checkpoint);
  const colorChanged=event=>{
    if (data.theme.color===event.target.value) return;
    data.theme.color=event.target.value;design();changed();
  };
  $('#custom-color').addEventListener('input',colorChanged);
  $('#custom-color').addEventListener('change',colorChanged);
  $('#resume-picker').addEventListener('change',event=>{
    checkpoint();
    const selected=library.resumes.find(item=>item.id===event.target.value);
    if (!selected) return;
    data=selected; library.activeId=data.id; photoRequest++; fillForm(); setStep('personal'); changed();
  });
  $('.editor-tabs').addEventListener('keydown',event=>{
    const tab=event.target.closest('[data-step]');
    if (!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const index=steps.indexOf(activeStep);
    const next=event.key==='Home'?0:event.key==='End'?steps.length-1:(index+(event.key==='ArrowRight'?1:-1)+steps.length)%steps.length;
    setStep(steps[next],true);
  });
  $('#photo-file').addEventListener('change',event=>{
    const file=event.target.files?.[0]; event.target.value='';
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>2*1024*1024) {message('Escolha uma foto JPG, PNG ou WebP de até 2 MB.',true);return;}
    const request=++photoRequest, resumeId=data.id;
    const reader=new FileReader();
    reader.onload=()=>{
      if (request!==photoRequest||resumeId!==data.id) return;
      const photo=M.photo(reader.result);
      if (!photo) {message('Não foi possível abrir essa imagem. Escolha outra foto.',true);return;}
      data.personal.photo=photo;syncPhoto();changed();
    };
    reader.onerror=()=>message('Não foi possível ler a foto. Escolha outra imagem.',true);
    reader.readAsDataURL(file);
  });
  for (const frame of document.querySelectorAll('.preview-canvas iframe')) frame.addEventListener('load',()=>fit(frame));
  window.addEventListener('resize',()=>{fit($('#resume-preview'));if(dialog.open)fit($('#full-preview'));});
  document.addEventListener('visibilitychange',checkpoint);
  window.addEventListener('pagehide',checkpoint);
  window.addEventListener('focus',checkpoint);
  window.addEventListener('beforeunload',event=>{
    checkpoint();
    if (hasUnsavedChanges) { event.preventDefault(); event.returnValue=''; }
  });
  if (typeof ResizeObserver==='function') { const observer=new ResizeObserver(()=>{fit($('#resume-preview'));if(dialog.open)fit($('#full-preview'));}); for(const canvas of document.querySelectorAll('.preview-canvas'))observer.observe(canvas); }
  load(); fillForm(); setStep('personal',false,false); renderPreview();
  if (hasUnsavedChanges) save(false); else savedStatus();
})();
