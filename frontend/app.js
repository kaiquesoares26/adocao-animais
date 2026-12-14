/* Protótipo sem servidor: os dados ficam no localStorage deste navegador. */
(() => {
  'use strict';
  const KEYS = { animals: 'lacos.animais.v1', adoptions: 'lacos.adocoes.v1' };
  const initialAnimals = [
    {id:1,nome:'Amora',especie:'Cachorro',raca:'SRD • caramelo',idade:2,porte:'Médio',status:'Disponível',emoji:'🐕',color:'#edddc8'},
    {id:2,nome:'Pipoca',especie:'Gato',raca:'SRD • tigrado',idade:1,porte:'Pequeno',status:'Disponível',emoji:'🐈',color:'#dbe5d4'},
    {id:3,nome:'Bento',especie:'Cachorro',raca:'Beagle',idade:4,porte:'Médio',status:'Disponível',emoji:'🐶',color:'#f0dfc9'},
    {id:4,nome:'Luna',especie:'Gato',raca:'SRD • cinza',idade:3,porte:'Pequeno',status:'Disponível',emoji:'🐈‍⬛',color:'#e5e1db'},
    {id:5,nome:'Nino',especie:'Outro',raca:'Coelho • mini lop',idade:1,porte:'Pequeno',status:'Disponível',emoji:'🐇',color:'#f0e4b9'},
    {id:6,nome:'Sol',especie:'Cachorro',raca:'SRD • dourada',idade:5,porte:'Grande',status:'Disponível',emoji:'🐕‍🦺',color:'#e7d8be'}
  ];
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  function read(key, fallback) {
    try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
    catch (error) { console.error('Falha ao ler dados locais', error); return fallback; }
  }
  let animals = read(KEYS.animals, initialAnimals);
  let adoptions = read(KEYS.adoptions, []);
  let activeFilter = 'Todos';
  let toastTimer;
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function toast(message) {
    const element = $('#toast'); element.textContent = message; element.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => element.classList.remove('show'), 3000);
  }
  function save() {
    try {
      localStorage.setItem(KEYS.animals, JSON.stringify(animals));
      localStorage.setItem(KEYS.adoptions, JSON.stringify(adoptions));
      return true;
    } catch (error) { console.error('Falha ao salvar dados locais', error); toast('Não foi possível salvar no navegador.'); return false; }
  }
  function render() {
    const query = $('#search').value.trim().toLocaleLowerCase('pt-BR');
    const available = animals.filter(a => a.status === 'Disponível');
    const shown = available.filter(a => {
      const type = activeFilter === 'Todos' || (activeFilter === 'Outros' ? !['Cachorro','Gato'].includes(a.especie) : a.especie === activeFilter);
      return type && a.nome.toLocaleLowerCase('pt-BR').includes(query);
    });
    $('#count-all').textContent = available.length;
    $('#animal-grid').innerHTML = shown.map(a => {
      const detail = [a.raca || a.especie, `${a.idade} ${a.idade === 1 ? 'ano' : 'anos'}`, a.porte].filter(Boolean).join(' · ');
      return `<article class="animal-card"><div class="card-image" style="background:${escapeHtml(a.color || '#e4ead7')}"><span class="status-chip">Disponível</span><span class="animal-emoji" aria-hidden="true">${escapeHtml(a.emoji || '🐾')}</span></div><div class="card-content"><div class="card-title-row"><h3>${escapeHtml(a.nome)}</h3><span class="card-heart">♡</span></div><p class="card-meta">${escapeHtml(detail)}</p><div class="card-divider"></div><div class="card-bottom"><span>Esperando por você</span><div class="card-actions"><button type="button" class="card-action" data-edit="${escapeHtml(a.id)}">Editar</button><button type="button" class="card-action danger" data-delete="${escapeHtml(a.id)}">Excluir</button><button type="button" class="adopt-action" data-adopt="${escapeHtml(a.id)}">Quero adotar ↗</button></div></div></div></article>`;
    }).join('');
    const none = animals.length === 0;
    $('#empty-state').classList.toggle('hidden', !none);
    $('#no-results').classList.toggle('hidden', none || shown.length > 0);
    $('#animal-grid').classList.toggle('hidden', shown.length === 0);
  }
  function openAnimalForm() { $('#animal-form').reset(); $('#form-error').textContent = ''; $('#animal-dialog').showModal(); }
  function closeDialogs() { $$('dialog[open]').forEach(d => d.close()); }
  function renderAdoptions() {
    const list = $('#adoptions-list');
    if (!adoptions.length) { list.innerHTML = '<p class="adoptions-empty">Ainda não há adoções registradas. A próxima história pode começar hoje. ♡</p>'; return; }
    list.innerHTML = [...adoptions].reverse().map(a => `<article class="adoption-row"><div><strong>${escapeHtml(a.nome_animal)} foi para casa ♡</strong><p>${escapeHtml(a.nome_adotante)} · ${escapeHtml(a.email)}</p></div><time>${new Date(a.data).toLocaleDateString('pt-BR')}</time></article>`).join('');
  }
  $('#open-register').addEventListener('click', openAnimalForm);
  $('#empty-register').addEventListener('click', openAnimalForm);
  $$('[data-close]').forEach(b => b.addEventListener('click', closeDialogs));
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  $$('.filter').forEach(b => b.addEventListener('click', () => {
    activeFilter = b.dataset.filter; $$('.filter').forEach(f => f.classList.toggle('active', f === b)); render();
  }));
  $('#search').addEventListener('input', render);
  $('#animal-grid').addEventListener('click', e => {
    const editButton = e.target.closest('[data-edit]');
    if (editButton) {
      const animal = animals.find(a => String(a.id) === editButton.dataset.edit);
      if (!animal) return;
      const form = $('#edit-animal-form');
      form.elements.animalId.value = animal.id;
      form.elements.nome.value = animal.nome;
      form.elements.especie.value = animal.especie;
      form.elements.raca.value = animal.raca || '';
      form.elements.idade.value = animal.idade;
      form.elements.porte.value = animal.porte || '';
      $('#edit-error').textContent = '';
      $('#edit-animal-dialog').showModal();
      return;
    }
    const deleteButton = e.target.closest('[data-delete]');
    if (deleteButton) {
      const index = animals.findIndex(a => String(a.id) === deleteButton.dataset.delete);
      if (index < 0) return;
      if (!window.confirm(`Deseja excluir o cadastro de ${animals[index].nome}?`)) return;
      const [animal] = animals.splice(index, 1);
      if (!save()) { animals.splice(index, 0, animal); return; }
      render();
      toast(`${animal.nome} foi removido da lista.`);
      return;
    }
    const button = e.target.closest('[data-adopt]'); if (!button) return;
    const animal = animals.find(a => String(a.id) === button.dataset.adopt);
    if (!animal || animal.status !== 'Disponível') { toast('Este animal não está mais disponível.'); render(); return; }
    const form = $('#adoption-form'); form.reset(); form.elements.animalId.value = animal.id;
    $('#adoption-pet').textContent = `${animal.nome} está esperando por uma família. Informe seus dados para registrar a adoção.`;
    $('#adoption-error').textContent = ''; $('#adoption-dialog').showModal();
  });
  $('#animal-form').addEventListener('submit', e => {
    e.preventDefault(); const data = new FormData(e.currentTarget);
    const nome = String(data.get('nome')).trim(), especie = String(data.get('especie')), idade = Number(data.get('idade'));
    if (!nome || !especie || !Number.isInteger(idade) || idade < 0) { $('#form-error').textContent = 'Informe nome, espécie e idade válida.'; return; }
    const animal = {id:animals.reduce((max,a) => Math.max(max,Number(a.id)||0),0)+1,nome,especie,raca:String(data.get('raca')).trim(),idade,porte:String(data.get('porte')),status:'Disponível',emoji:({Cachorro:'🐕',Gato:'🐈',Outro:'🐇'})[especie]};
    animals.push(animal); if (!save()) { animals.pop(); return; }
    $('#animal-dialog').close(); render(); toast(`${nome} já pode conhecer sua nova família!`);
  });
  $('#edit-animal-form').addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const animal = animals.find(a => String(a.id) === String(data.get('animalId')));
    if (!animal) { $('#edit-error').textContent = 'Animal não encontrado na lista.'; return; }
    const nome = String(data.get('nome')).trim();
    const especie = String(data.get('especie')).trim();
    const idade = Number(data.get('idade'));
    if (!nome || !especie || !Number.isInteger(idade) || idade < 0) {
      $('#edit-error').textContent = 'Informe nome, espécie e uma idade válida.';
      return;
    }
    const previous = {...animal};
    Object.assign(animal, {
      nome,
      especie,
      raca: String(data.get('raca')).trim(),
      idade,
      porte: String(data.get('porte')),
      emoji: ({Cachorro:'🐕',Gato:'🐈',Outro:'🐇'})[especie] || '🐾'
    });
    if (!save()) { Object.assign(animal, previous); return; }
    $('#edit-animal-dialog').close();
    render();
    toast(`As informações de ${nome} foram atualizadas.`);
  });
  $('#adoption-form').addEventListener('submit', e => {
    e.preventDefault(); const form = e.currentTarget, data = new FormData(form);
    const animal = animals.find(a => String(a.id) === String(data.get('animalId')));
    if (!animal) { $('#adoption-error').textContent = 'Animal não encontrado. Atualize e tente novamente.'; return; }
    if (animal.status !== 'Disponível') { $('#adoption-error').textContent = 'Este animal já foi adotado.'; return; }
    const nome = String(data.get('nome_adotante')).trim(), telefone = String(data.get('telefone')).trim(), email = String(data.get('email')).trim();
    if (!nome || !telefone || !email) { $('#adoption-error').textContent = 'Preencha todos os campos obrigatórios.'; return; }
    animal.status = 'Adotado';
    const adoption = {id:adoptions.reduce((max,a) => Math.max(max,Number(a.id)||0),0)+1,id_animal:animal.id,nome_animal:animal.nome,nome_adotante:nome,telefone,email,data:new Date().toISOString()};
    adoptions.push(adoption); if (!save()) { animal.status = 'Disponível'; adoptions.pop(); return; }
    $('#adoption-dialog').close(); render(); toast(`Adoção de ${animal.nome} registrada com carinho!`);
  });
  $('#show-adoptions').addEventListener('click', () => { renderAdoptions(); $('#adoptions-dialog').showModal(); });
  render();
})();
