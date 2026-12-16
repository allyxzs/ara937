// Cartório de registro: mesa de madeira, livro encadernado em couro
// verde com filete dourado, páginas pautadas com margem vermelha,
// fichas de identidade, carimbos e selo. Tudo inline, sem CDN.
export const PAGINA_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 937 — Cartório de Identidade de Agentes</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;font-family:Georgia,'Times New Roman',serif;color:#2c2114;
    background:#4a3421;background-image:repeating-linear-gradient(90deg,#523a24 0 118px,#46301d 118px 122px)}
  .capa{max-width:1060px;margin:28px auto;padding:18px;border-radius:10px;
    background:#173d2c;background-image:radial-gradient(circle,rgba(255,255,255,.05) 1px,transparent 1.4px);
    background-size:14px 14px;box-shadow:0 22px 55px rgba(0,0,0,.55);border:2px solid #0e2a1e}
  .filete{border:2px solid #c9a227;border-radius:6px;padding:16px 16px 20px}
  .cabeca{text-align:center;color:#e8d9a8;margin-bottom:14px}
  .cabeca h1{margin:0;font-size:29px;letter-spacing:3px;text-transform:uppercase;font-weight:normal}
  .cabeca p{margin:6px 0 0;font-style:italic;color:#cdb877}
  .aviso{font-family:ui-monospace,Menlo,monospace;font-size:12.5px;color:#5b1414;background:#fbe9c9;
    border:1.5px dashed #a31621;border-radius:4px;padding:9px 12px;margin:0 4px 14px;text-align:center}
  .livro{display:flex;background:#f7efda;border-radius:4px;overflow:hidden;
    box-shadow:inset 0 0 40px rgba(120,90,40,.25)}
  .pagina{flex:1;padding:20px 22px 24px;position:relative;
    background-image:repeating-linear-gradient(180deg,transparent 0 27px,rgba(140,110,60,.16) 27px 28px)}
  .pagina.esquerda{border-right:3px solid #d8c9a3;box-shadow:inset -22px 0 26px -18px rgba(90,65,30,.55)}
  .pagina.direita{box-shadow:inset 22px 0 26px -18px rgba(90,65,30,.55)}
  .pagina::before{content:"";position:absolute;top:0;bottom:0;width:1.5px;background:rgba(192,57,43,.5)}
  .pagina.esquerda::before{left:44px}
  .pagina.direita::before{left:34px}
  .pagina h2{margin:0 0 4px 30px;font-size:17px;letter-spacing:2px;text-transform:uppercase;color:#173d2c}
  .pagina .sub{margin:0 0 14px 30px;font-style:italic;font-size:13px;color:#6b5836}
  .ficha{margin:0 0 14px 30px;background:#fffaf0;border:1px solid #cbb98d;
    padding:12px 14px;position:relative;box-shadow:0 3px 8px rgba(90,65,30,.18)}
  .ficha h3{margin:0 118px 3px 0;font-size:16px}
  .ficha .meta{font-family:ui-monospace,monospace;font-size:11.5px;color:#6b5836;line-height:1.55}
  .ficha .motivo{font-size:13px;font-style:italic;margin-top:6px;color:#4a3a20}
  .carimbo{position:absolute;top:10px;right:10px;border:2.5px solid;border-radius:4px;
    font-family:ui-monospace,monospace;font-weight:bold;font-size:12px;letter-spacing:2px;
    padding:3px 8px;transform:rotate(-6deg);opacity:.88;background:rgba(255,250,240,.6)}
  .c-valido{color:#1e6b3a;border-color:#1e6b3a}
  .c-expirado{color:#9a6a00;border-color:#9a6a00}
  .c-revogado{color:#a31621;border-color:#a31621}
  .c-adulterado{color:#5b1a6e;border-color:#5b1a6e}
  form{margin-left:30px}
  label{display:block;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#6b5836;margin:12px 0 3px}
  input,select{width:100%;font-family:Georgia,serif;font-size:15px;padding:7px 9px;color:#2c2114;
    background:rgba(255,250,240,.85);border:1px solid #cbb98d;border-bottom:2px solid #a8842c}
  input.mono{font-family:ui-monospace,monospace;font-size:11.5px}
  button{margin-top:16px;background:#173d2c;color:#e8d9a8;border:2px solid #c9a227;border-radius:4px;
    font-family:Georgia,serif;font-size:16px;letter-spacing:1px;padding:10px 22px;cursor:pointer}
  button:hover{background:#1f5139}
  .veredito{margin:18px 0 0 30px;min-height:44px;position:relative}
  .veredito .carimbo{position:static;display:inline-block;font-size:17px;padding:6px 14px}
  .veredito p{font-style:italic;font-size:13.5px;margin:10px 0 0;color:#4a3a20}
  .selo{position:absolute;right:22px;bottom:18px;width:84px;height:84px;border-radius:50%;
    border:3px double #c9a227;color:#8a6d1c;display:flex;flex-direction:column;align-items:center;
    justify-content:center;font-size:12px;letter-spacing:2px;transform:rotate(-9deg);
    background:radial-gradient(circle,rgba(201,162,39,.16),transparent 70%)}
  .resumo{font-family:ui-monospace,monospace;font-size:12.5px;color:#e8d9a8;text-align:center;margin:14px 0 0}
  .erro{color:#ffd9d4;font-family:ui-monospace,monospace;font-size:13px;margin:10px 0 0 30px}
  footer{margin-top:8px;text-align:center;color:#cdb877;font-style:italic;font-size:13px}
  @media(max-width:820px){.livro{flex-direction:column}.pagina.esquerda{border-right:none;border-bottom:3px solid #d8c9a3}}
</style>
</head>
<body>
<div class="capa"><div class="filete">
  <div class="cabeca">
    <h1>Cartório · ARA 937</h1>
    <p>Identidade de Agentes — livro de registro, fichas e carimbos de verificação.</p>
  </div>
  <div class="aviso">SIMULAÇÃO ROTULADA: assinatura de brinquedo com chave pública de demonstração.
  Não é criptografia real de identidade e não prova quem alguém é. Identidades fictícias, tudo em 127.0.0.1:9370.</div>
  <div class="livro">
    <section class="pagina esquerda">
      <h2>Livro de registro</h2>
      <p class="sub" id="sub-livro">folha da demonstração — confira cada ficha</p>
      <div id="fichas"></div>
    </section>
    <section class="pagina direita">
      <h2>Conferir credencial</h2>
      <p class="sub">apresente a ficha ao cartório; altere um campo e veja o carimbo mudar</p>
      <form id="form">
        <label for="escolha">Ficha da demonstração</label>
        <select id="escolha"></select>
        <label for="f-id">Identificador</label><input id="f-id">
        <label for="f-nome">Nome</label><input id="f-nome">
        <label for="f-papel">Papel</label><input id="f-papel">
        <label for="f-emissor">Emissor</label><input id="f-emissor">
        <label for="f-validade">Validade (AAAA-MM-DD)</label><input id="f-validade">
        <label for="f-impressao">Impressão digital (SHA-256)</label><input id="f-impressao" class="mono">
        <label for="f-assinatura">Assinatura simulada (HMAC de brinquedo)</label><input id="f-assinatura" class="mono">
        <button type="submit">Conferir no cartório</button>
        <div class="erro" id="erro"></div>
      </form>
      <div class="veredito" id="veredito"></div>
      <div class="selo"><span>ARA</span><span>937</span></div>
    </section>
  </div>
  <p class="resumo" id="resumo"></p>
  <footer>impressão = SHA-256 canônico dos campos · assinatura simulada = HMAC com chave pública · revogação manda no livro</footer>
</div></div>
<script>
var CARIMBO={valido:'REGISTRADO',expirado:'EXPIRADO',revogado:'REVOGADO',adulterado:'ADULTERADO'};
var fichasDemo=[];
function escapar(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function preencher(c){
  document.getElementById('f-id').value=c.id;
  document.getElementById('f-nome').value=c.nome;
  document.getElementById('f-papel').value=c.papel;
  document.getElementById('f-emissor').value=c.emissor;
  document.getElementById('f-validade').value=c.validade;
  document.getElementById('f-impressao').value=c.impressaoDigital;
  document.getElementById('f-assinatura').value=c.assinatura;
}
function desenharLivro(r){
  fichasDemo=r.resultados;
  document.getElementById('sub-livro').textContent=
    'folha da demonstração · data de referência '+r.dataReferencia+' · revogações: '+(r.revogacoes.join(', ')||'nenhuma');
  document.getElementById('fichas').innerHTML=r.resultados.map(function(i){
    return '<article class="ficha"><div class="carimbo c-'+i.veredito+'">'+CARIMBO[i.veredito]+'</div>'+
      '<h3>'+escapar(i.id)+' · '+escapar(i.nome)+'</h3>'+
      '<div class="meta">papel: '+escapar(i.papel)+'<br>emissor: '+escapar(i.emissor)+
      '<br>validade: '+i.validade+' · estado: '+i.estado+
      '<br>impressão: '+i.impressaoDigital.slice(0,16)+'…</div>'+
      '<p class="motivo">'+escapar(i.motivos.join(' '))+'</p></article>';
  }).join('');
  var escolha=document.getElementById('escolha');
  escolha.innerHTML=r.resultados.map(function(i,idx){
    return '<option value="'+idx+'">'+escapar(i.id)+' · '+escapar(i.nome)+'</option>';
  }).join('');
  preencher(r.resultados[0].credencial);
  document.getElementById('resumo').textContent=
    'válido '+r.resumo.valido+' · expirado '+r.resumo.expirado+' · revogado '+r.resumo.revogado+
    ' · adulterado '+r.resumo.adulterado+' · total '+r.total+' (simulação, identidades fictícias)';
}
document.getElementById('escolha').addEventListener('change',function(e){
  preencher(fichasDemo[Number(e.target.value)].credencial);
  document.getElementById('veredito').innerHTML='';
});
document.getElementById('form').addEventListener('submit',async function(e){
  e.preventDefault();
  var erro=document.getElementById('erro'); erro.textContent='';
  var credencial={
    id:document.getElementById('f-id').value,
    nome:document.getElementById('f-nome').value,
    papel:document.getElementById('f-papel').value,
    emissor:document.getElementById('f-emissor').value,
    validade:document.getElementById('f-validade').value,
    impressaoDigital:document.getElementById('f-impressao').value,
    assinatura:document.getElementById('f-assinatura').value
  };
  var r=await fetch('/api/verificar',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({credencial:credencial})});
  var dados=await r.json();
  if(!r.ok){erro.textContent='O cartório recusou a ficha: '+(dados.erro||r.status);return;}
  var i=dados.resultados[0];
  document.getElementById('veredito').innerHTML=
    '<span class="carimbo c-'+i.veredito+'">'+CARIMBO[i.veredito]+'</span>'+
    '<p>'+escapar(i.motivos.join(' '))+'</p>';
});
fetch('/api/demo').then(function(r){return r.json();}).then(desenharLivro);
</script>
</body>
</html>
`;
