'use strict';
let language='fr';try{if(localStorage.getItem('elcamor-language')==='en')language='en'}catch{}
const nav=document.querySelector('#nav'),menu=document.querySelector('#menu'),lang=document.querySelector('#lang');
const endpoint='https://ivchdgvzmtcchmbxjviy.supabase.co/rest/v1/';
const key='sb_publishable_1zqO8TIGrZOwyAknbiGeLQ_a5FsMu7H';
const cache={};
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
function node(tag,value){const el=document.createElement(tag);el.textContent=value;return el}
function localized(row,field){return row[field+'_'+language]||row[field+'_fr']||''}
function safeUrl(value){try{const u=new URL(value,location.origin);return ['http:','https:'].includes(u.protocol)?u.href:null}catch{return null}}
function appendImage(card,v){if(!v.image_url)return;const url=safeUrl(v.image_url);if(!url||!url.startsWith('https://'))return;const img=document.createElement('img');img.src=url;img.alt=v.name||localized(v,'title');img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.style.cssText='display:block;width:100%;max-height:240px;object-fit:contain;margin-bottom:16px;border-radius:10px';card.append(img)}
function render(){
document.documentElement.lang=language;const fr=language==='fr';
document.querySelectorAll('[data-fr][data-en]').forEach(e=>e.textContent=e.dataset[language]);
lang.textContent=fr?'EN':'FR';lang.setAttribute('aria-label',fr?'Switch to English':'Passer en français');menu.setAttribute('aria-label',fr?'Menu de navigation':'Navigation menu');
const portfolio=document.querySelector('#portfolio');
if(portfolio&&cache.group_companies){portfolio.replaceChildren();for(const v of cache.group_companies){const a=node('article','');a.className='venture';appendImage(a,v);a.append(node('span',localized(v,'title')),node('h3',v.name),node('p',localized(v,'body')));const url=safeUrl(v.website);if(v.website&&url){const link=node('a',fr?'Découvrir le projet':'Explore the venture');link.href=url;link.className='cta venture-link';a.append(link)}portfolio.append(a)}if(!portfolio.children.length)portfolio.append(node('p',fr?'Aucun projet publié actuellement.':'No published ventures at present.'))}
const news=document.querySelector('#cms-news');if(news&&cache.group_news){news.replaceChildren();for(const v of cache.group_news){const a=node('article','');appendImage(a,v);a.append(node('h2',localized(v,'title')),node('p',localized(v,'body')));news.append(a)}if(!news.children.length)news.append(node('p',fr?'Aucune actualité publiée actuellement.':'No published news at present.'))}
if(cache.group_content){for(const el of document.querySelectorAll('[data-cms]')){const row=cache.group_content.find(r=>r.slug===el.dataset.cms);el.hidden=!row;if(row){el.textContent=localized(row,el.dataset.field);}}}
}
async function load(table,fields){const q=new URLSearchParams({select:fields,published:'eq.true',order:'updated_at.desc,id.asc'});const response=await fetch(endpoint+table+'?'+q,{headers:{apikey:key},cache:'no-store'});if(!response.ok)throw Error('CMS '+response.status);const rows=await response.json();if(!Array.isArray(rows))throw Error('CMS response invalid');cache[table]=rows;render()}
lang.addEventListener('click',()=>{language=language==='fr'?'en':'fr';try{localStorage.setItem('elcamor-language',language)}catch{}render()});
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});
for(const id of ['portfolio','cms-news']){const el=document.getElementById(id);if(el)el.replaceChildren(node('p',language==='fr'?'Chargement…':'Loading…'))}for(const el of document.querySelectorAll('[data-cms]'))el.hidden=true;
render();document.querySelector('header').classList.add('js-ready');menu.hidden=false;lang.hidden=false;
const jobs=[];if(document.querySelector('#portfolio'))jobs.push(load('group_companies','id,name,slug,title_fr,title_en,body_fr,body_en,website,image_url'));if(document.querySelector('#cms-news'))jobs.push(load('group_news','id,slug,title_fr,title_en,body_fr,body_en,image_url'));if(document.querySelector('[data-cms]'))jobs.push(load('group_content','id,slug,title_fr,title_en,body_fr,body_en'));
Promise.allSettled(jobs).then(results=>{if(results.some(r=>r.status==='rejected')){for(const [table,id] of [['group_companies','portfolio'],['group_news','cms-news']]){const el=document.getElementById(id);if(el&&!cache[table])el.replaceChildren(node('p',language==='fr'?'Contenu temporairement indisponible.':'Content temporarily unavailable.'))}const notice=node('p',language==='fr'?'Certaines informations ne sont pas disponibles actuellement.':'Some information is currently unavailable.');notice.setAttribute('role','status');document.querySelector('main').prepend(notice)}});
