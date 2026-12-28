const agents = [
  ["Backend — Arquitetura","Estrutura de servidor, APIs, banco de dados e segurança.","BACKEND"],
  ["Frontend — Interface","Construção das telas, componentes e experiência visual.","FRONTEND"],
  ["Lógica de Programação","Algoritmos, estados, validações e integração entre módulos.","LÓGICA"],
  ["Lógica de RPG","Progressão, atributos, combate, habilidades e sistemas de jogo.","SISTEMAS RPG"],
  ["Regras do Criador","Preservar e validar as regras personalizadas definidas pelo jogador.","REGRAS"],
  ["Design","Identidade visual, hierarquia, legibilidade e consistência da interface.","DESIGN"],
  ["Computação","Desempenho, arquitetura computacional, compatibilidade e otimização.","COMPUTAÇÃO"],
  ["Programação","Implementação, qualidade de código, testes e manutenção.","CÓDIGO"],
  ["Frontend — Revisão","Revisão independente de interface, acessibilidade e responsividade.","FRONTEND QA"],
  ["Backend — Revisão","Revisão independente de APIs, dados, permissões e segurança.","BACKEND QA"]
];
const $ = s => document.querySelector(s);
const read = key => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
let requests = read("dbv_requests"), history = read("dbv_history");
function save(){localStorage.setItem("dbv_requests",JSON.stringify(requests));localStorage.setItem("dbv_history",JSON.stringify(history));render();}
function log(message){history.unshift({message,date:new Date().toLocaleString("pt-BR")});}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600);}
function renderAgents(){$("#agent-grid").innerHTML=agents.map((a,i)=>'<article class="agent-card"><div class="agent-number">'+String(i+1).padStart(2,"0")+'</div><div><h3>'+a[0]+'</h3><p>'+a[1]+'</p><small>'+a[2]+'</small></div></article>').join("");}
function render(){
 const pending=requests.filter(r=>r.status==="Pendente").length;
 $("#proposal-count").textContent=pending;$("#stat-proposals").textContent=String(pending).padStart(2,"0");$("#stat-decisions").textContent=String(history.length).padStart(2,"0");
 const list=$("#proposal-list");
 list.innerHTML=requests.length?requests.map(r=>'<article class="proposal-card"><small>'+r.date+' · SOLICITAÇÃO</small><h3>'+escapeHtml(r.title)+'</h3><p>'+escapeHtml(r.detail||"Sem detalhes adicionais.")+'</p><small>STATUS: '+r.status+'</small></article>').join(""):'<div class="empty-state"><span>▤</span><h3>Nenhuma proposta por enquanto</h3><p>As propostas aparecerão aqui para sua avaliação.</p></div>';
 $("#history-list").innerHTML=history.length?history.map(h=>'<article class="history-item"><small>'+h.date+'</small><p>'+escapeHtml(h.message)+'</p></article>').join(""):'<div class="empty-state"><span>◷</span><h3>Histórico vazio</h3><p>Suas ações aparecerão aqui.</p></div>';
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));document.querySelectorAll(".nav-item").forEach(v=>v.classList.toggle("active",v.dataset.view===name));$("#crumb-current").textContent=({overview:"VISÃO GERAL",agents:"EQUIPE DE AGENTES",proposals:"PROPOSTAS",history:"HISTÓRICO"})[name];}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.goto)));
$("#request-form").addEventListener("submit",e=>{e.preventDefault();const title=$("#request-title").value.trim();if(!title)return;requests.unshift({id:Date.now(),title,detail:$("#request-detail").value.trim(),status:"Pendente",date:new Date().toLocaleString("pt-BR")});log("Nova solicitação registrada: "+title);save();e.target.reset();showView("proposals");toast("Solicitação registrada neste dispositivo.");});
renderAgents();render();