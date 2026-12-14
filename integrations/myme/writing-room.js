export function articleWorkspace({ state, el, button, api, openConversation, render, toast }) {
  const names = { kejsancoku: 'KejsanCoku.com', kroskot: 'KROSKOT', makinaelektrike: 'Makina Elektrike' };
  function room(page) {
    const section = el('section', { class: 'reader-content' });
    section.append(el('h2', {}, 'ContentFlow articles'));
    const projects = state.chats.filter(c => c.editorial);
    const form = el('form', { class: 'contentflow-form' });
    const controls = {};
    function field(key, label, tag, attrs = {}) {
      const wrapper = el('label');
      const labelId = 'contentflow-' + key + '-label';
      wrapper.append(el('span', { id: labelId }, label));
      controls[key] = el(tag, { ...attrs, 'aria-labelledby': labelId });
      wrapper.append(controls[key]);
      form.append(wrapper);
      return controls[key];
    }
    const site = field('site', 'Website', 'select');
    for (const [key, name] of Object.entries(names)) site.append(el('option', { value: key }, name));
    const dossier = field('project', 'MyMe project context', 'select');
    dossier.append(el('option', { value: '' }, 'Across projects'));
    for (const doc of state.docs.filter(d => d.group === 'Project dossiers')) dossier.append(el('option', { value: doc.file }, doc.title));
    field('title', 'Working title', 'input', { required: '', maxlength: '180' });
    field('brief', 'What should the reader learn?', 'textarea', { required: '', rows: '3', maxlength: '6000' });
    field('audience', 'Audience', 'input', { maxlength: '500' });
    field('keyword', 'Search phrase (optional)', 'input', { maxlength: '300' });
    field('evidence', 'Evidence, source links and approved firsthand details', 'textarea', { rows: '3', maxlength: '10000' });
    field('voice', 'Writing samples or voice preferences', 'textarea', { rows: '3', maxlength: '6000' });
    function siteDefaults() {
      const previous = projects.find(c => c.editorial.site === site.value)?.editorial;
      const path = previous?.project || ('projects/' + site.value + '.md');
      dossier.value = [...dossier.options].some(option => option.value === path) ? path : '';
      controls.voice.value = previous?.voice || '';
      controls.audience.value = previous?.audience || '';
    }
    site.onchange = siteDefaults;
    siteDefaults();
    const create = el('button', { type: 'submit', class: 'btn primary' }, 'Create article project');
    form.append(create);
    form.onsubmit = async event => {
      event.preventDefault();
      if (create.disabled) return;
      create.disabled = true;
      try {
        const fields = Object.fromEntries(Object.entries(controls).map(([key, control]) => [key, control.value]));
        const chat = await api('/api/contentflow/projects', fields);
        state.chats.unshift(chat);
        openConversation(chat);
      } catch (error) { toast(error.message); }
      finally { create.disabled = false; }
    };
    const newProject = el('details');
    newProject.open = projects.length === 0;
    newProject.append(el('summary', { class: 'btn' }, 'New article project'), form);
    section.append(newProject);
    if (projects.length) {
      const list = el('div', { class: 'message-meta' });
      for (const chat of projects) list.append(button(names[chat.editorial.site] + ' · ' + chat.title, () => openConversation(chat)));
      section.append(list);
    }
    page.append(section);
  }
  function project(page, chat) {
    const article = chat.editorial;
    const section = el('section', { class: 'reader-content' });
    section.append(el('small', {}, names[article.site] + ' · ContentFlow'), el('h2', {}, chat.title), el('p', {}, article.brief));
    const revisions = chat.messages.filter(m => m.role === 'assistant' && m.status === 'completed')
      .flatMap(m => m.artifacts || []).filter(a => a.name === 'article.json').reverse();
    function guideLabel(id) {
      const message = chat.messages.find(m => m.role === 'assistant' && m.artifacts?.some(a => a.id === id));
      return message?.editorialGuide?.sources?.length ? 'Writing guides · ' + message.editorialGuide.sources.join(' + ') : 'Earlier revision · guide version unrecorded';
    }
    if (article.delivery) {
      section.append(el('small', {}, guideLabel(article.delivery.artifactId)));
      section.append(el('a', { class: 'btn primary', href: article.delivery.url, target: '_blank', rel: 'noopener noreferrer' }, 'Open dashboard draft ↗'));
    } else if (revisions.length) {
      const select = el('select', { 'aria-label': 'Article revision' });
      revisions.forEach((revision, i) => select.append(el('option', { value: revision.id }, 'Revision ' + (revisions.length - i) + ' · ' + new Date(revision.created).toLocaleString())));
      const download = el('a', { class: 'btn', download: 'article.json' }, 'Download import JSON');
      const preview = el('details');
      const pre = el('pre', { class: 'output-code' });
      preview.append(el('summary', {}, 'Inspect article JSON'), pre);
      const guide = el('small');
      let current;
      function refresh() {
        current = revisions.find(r => r.id === select.value);
        guide.textContent = guideLabel(current.id);
        download.href = current.downloadUrl;
        pre.textContent = '';
        preview.open = false;
      }
      preview.ontoggle = async () => {
        if (!preview.open || pre.textContent) return;
        const item = current;
        try {
          const response = await fetch(item.downloadUrl);
          if (!response.ok) throw new Error('Could not load this revision.');
          const value = await response.json();
          if (item === current) pre.textContent = JSON.stringify(value, null, 2);
        } catch (e) { toast(e.message); }
      };
      select.onchange = refresh;
      refresh();
      section.append(select, guide, download, preview);
      const connected = state.contentFlowConnections?.[article.site] ?? (article.site === 'kejsancoku' && state.contentFlowConnected);
      if (connected) {
        const send = button('Send draft to ' + names[article.site], async () => {
          if (send.disabled) return;
          send.disabled = true;
          select.disabled = true;
          try {
            article.delivery = await api('/api/contentflow/deliver', { chatId: chat.id, artifactId: select.value });
            render();
          } catch (e) { toast(e.message); }
          finally { send.disabled = false; select.disabled = false; }
        }, 'btn primary');
        section.append(send);
      } else {
        section.append(el('p', { class: 'helper-note' }, article.site === 'makinaelektrike' ? 'Import the JSON under Blog in the Makina Elektrike dashboard.' : article.site === 'kroskot' ? 'Import the JSON in Master Admin → Content.' : 'Import the JSON in the site dashboard under Posts. Direct delivery becomes available when the site credential is configured.'));
      }
    }
    page.append(section);
  }
  return { room, project };
}
