(() => {
  const $ = id => document.getElementById(id);
  const colors = ['#a3e635','#facc15','#06b6d4','#a855f7','#16a34a','#111827','#ef4444','#2563eb','#f87171','#fb923c','#ec4899','#8b5cf6','#5b7cf5','#10b981','#84cc16','#7c3aed','#059669','#ea580c','#3346b8','#be185d','#6d28d9','#4b5563','#1d4ed8'];
  const defaultNodes = [
    {id:'n0',digit:'0',x:8,y:18},{id:'n1',digit:'1',x:25,y:18},{id:'n2',digit:'2',x:50,y:18},{id:'n3',digit:'3',x:78,y:18},
    {id:'n4',digit:'4',x:25,y:52},{id:'n5',digit:'5',x:50,y:52},{id:'n6',digit:'6',x:78,y:52},
    {id:'n7',digit:'7',x:25,y:85},{id:'n8',digit:'8',x:50,y:85},{id:'n9',digit:'9',x:78,y:85}
  ];
  let nodes = structuredClone(defaultNodes), connections = [], selectedDigit = '0', activeColor = colors[7], connectMode = false, connectFrom = null, drag = null, suppressClickId = null, nextId = 1;
  const board = $('boardWrap'), svg = $('connectionSvg'), layer = $('nodesLayer');
  const NS = 'http://www.w3.org/2000/svg';
  function nodeById(id){return nodes.find(n=>n.id===id)}
  function makeSvg(tag,attrs){const e=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));return e}
  function render(){
    layer.innerHTML='';
    nodes.forEach(n=>{const el=document.createElement('button');el.className='digit-node'+(n.digit===selectedDigit?' active':'')+(n.digit===String(($('resultInput').value||'').slice(-1))?' result-hit':'')+(connectFrom===n.id?' connect-source':'');el.type='button';el.textContent=n.digit;el.style.left=n.x+'%';el.style.top=n.y+'%';el.dataset.id=n.id;el.setAttribute('aria-label','Digit '+n.digit+', drag to move');el.addEventListener('pointerdown',onPointerDown);el.addEventListener('click',onNodeClick);layer.appendChild(el)});
    renderLines();renderList();
  }
  function point(n){return {x:board.clientWidth*n.x/100,y:board.clientHeight*n.y/100}}
  function renderLines(){svg.setAttribute('viewBox',`0 0 ${board.clientWidth} ${board.clientHeight}`);svg.innerHTML='';connections.forEach(c=>{const a=nodeById(c.from),b=nodeById(c.to);if(!a||!b)return;const p=point(a),q=point(b);const line=makeSvg('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y,stroke:c.color,'stroke-width':4,'stroke-linecap':'round'});svg.appendChild(line);const hit=makeSvg('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y,stroke:'transparent','stroke-width':18,'pointer-events':'stroke','data-id':c.id,cursor:'pointer'});hit.addEventListener('click',()=>selectConnection(c.id));svg.appendChild(hit)})}
  function renderList(){$('connectionCount').textContent=connections.length;$('connectionList').innerHTML='';if(!connections.length){$('connectionList').innerHTML='<p class="muted">No connections yet. Choose Connect, then tap two digit boxes.</p>';return}connections.forEach(c=>{const a=nodeById(c.from),b=nodeById(c.to);const row=document.createElement('div');row.className='connection-item';const chip=document.createElement('i');chip.className='line-chip';chip.style.background=c.color;const name=document.createElement('span');name.className='connection-name';name.textContent=(a?.digit??'?')+' → '+(b?.digit??'?');const color=document.createElement('input');color.type='color';color.value=c.color;color.title='Edit this line color';color.addEventListener('input',()=>{c.color=color.value;renderLines();chip.style.background=c.color});const del=document.createElement('button');del.className='icon-btn';del.textContent='×';del.title='Delete connection';del.addEventListener('click',()=>{connections=connections.filter(x=>x.id!==c.id);render()});row.append(chip,name,color,del);$('connectionList').appendChild(row)})}
  function selectConnection(id){const c=connections.find(x=>x.id===id);if(!c)return;activeColor=c.color;$('customColor').value=c.color;document.querySelectorAll('.swatch').forEach(s=>s.classList.toggle('selected',s.dataset.color.toLowerCase()===c.color.toLowerCase()))}
  function onNodeClick(e){const id=e.currentTarget.dataset.id;if(suppressClickId===id){suppressClickId=null;e.preventDefault();return;}if(!connectMode){selectedDigit=nodeById(id).digit;$('selectedDigit').value=selectedDigit;render();return}if(!connectFrom){connectFrom=id; $('statusText').textContent='Now choose the destination digit.';render();return}if(connectFrom===id){connectFrom=null;render();return}connections.push({id:'c'+nextId++,from:connectFrom,to:id,color:activeColor});connectFrom=null;$('statusText').textContent='Connection added. Each line can be recolored or deleted independently.';render()}
  function onPointerDown(e){if(connectMode||e.button>0)return;const el=e.currentTarget,n=nodeById(el.dataset.id);if(!n)return;e.preventDefault();suppressClickId=null;drag={id:n.id,pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,moved:false};el.setPointerCapture(e.pointerId);el.addEventListener('pointermove',onPointerMove);el.addEventListener('pointerup',onPointerUp,{once:true});el.addEventListener('pointercancel',onPointerUp,{once:true})}
  function onPointerMove(e){if(!drag||e.pointerId!==drag.pointerId)return;const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;if(Math.abs(dx)+Math.abs(dy)>3)drag.moved=true;if(!drag.moved)return;const n=nodeById(drag.id);if(!n)return;n.x=Math.max(5,Math.min(95,n.x+dx/board.clientWidth*100));n.y=Math.max(8,Math.min(92,n.y+dy/board.clientHeight*100));drag.startX=e.clientX;drag.startY=e.clientY;const el=layer.querySelector(`[data-id="${n.id}"]`);if(el){el.style.left=n.x+'%';el.style.top=n.y+'%'}renderLines()}
  function onPointerUp(e){if(!drag||e.pointerId!==drag.pointerId)return;const id=drag.id,wasMoved=drag.moved;drag=null;if(wasMoved){suppressClickId=id;render();$('statusText').textContent='Digit moved. Its colored connections follow automatically.'}}
  function setConnectMode(){connectMode=!connectMode;connectFrom=null;$('connectMode').classList.toggle('primary',connectMode);$('connectMode').textContent=connectMode?'✓ Connecting':'＋ Connect';$('statusText').textContent=connectMode?'Choose a starting digit, then a destination.':'Drag a digit box to move it. Choose Connect to draw a line.';render()}
  function setColor(color){activeColor=color;document.querySelectorAll('.swatch').forEach(s=>s.classList.toggle('selected',s.dataset.color.toLowerCase()===color.toLowerCase()))}
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  function exportData(){return {app:'3D Color Board',version:1,result:$('resultInput').value,lastDigit:$('lastDigit').textContent,selectedDigit,nodes,connections}}
  function exportJSON(){download(new Blob([JSON.stringify(exportData(),null,2)],{type:'application/json'}),'3d-board.json')}
  function importData(data){if(!data||!Array.isArray(data.nodes)||!Array.isArray(data.connections))throw Error('Invalid board JSON.');const validNodes=data.nodes.filter(n=>typeof n.id==='string'&&/^\d$/.test(String(n.digit))&&Number.isFinite(+n.x)&&Number.isFinite(+n.y));if(validNodes.length!==10)throw Error('JSON must contain exactly 10 digit boxes.');nodes=validNodes.map(n=>({...n,digit:String(n.digit),x:Math.max(0,Math.min(100,+n.x)),y:Math.max(0,Math.min(100,+n.y))}));connections=data.connections.filter(c=>nodeById(c.from)&&nodeById(c.to)).map((c,i)=>({id:String(c.id||'c'+(i+1)),from:c.from,to:c.to,color:/^#[0-9a-f]{6}$/i.test(c.color)?c.color:'#2563eb'}));$('resultInput').value=String(data.result||'').replace(/\D/g,'').slice(0,3);$('lastDigit').textContent=$('resultInput').value.slice(-1)||'—';selectedDigit=/^\d$/.test(String(data.selectedDigit))?String(data.selectedDigit):'0';$('selectedDigit').value=selectedDigit;nextId=connections.length+1;render()}
  function svgMarkup(){const w=board.clientWidth,h=board.clientHeight;let markup=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#fff"/>`;connections.forEach(c=>{const a=nodeById(c.from),b=nodeById(c.to);if(!a||!b)return;const p=point(a),q=point(b);markup+=`<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="${c.color}" stroke-width="4" stroke-linecap="round"/>`});nodes.forEach(n=>{const p=point(n),hit=n.digit===String(($('resultInput').value||'').slice(-1));markup+=`<rect x="${p.x-56}" y="${p.y-56}" width="112" height="112" rx="15" fill="#fff" stroke="${hit?'#ef4444':n.digit===selectedDigit?'#2864df':'#dfe3e9'}" stroke-width="${hit||n.digit===selectedDigit?3:1.5}"/><text x="${p.x}" y="${p.y+17}" text-anchor="middle" font-family="Arial,sans-serif" font-size="48" fill="#141c2b">${n.digit}</text>`});return markup+'</svg>'}
  function exportSVG(){download(new Blob([svgMarkup()],{type:'image/svg+xml'}),'3d-board.svg')}
  function exportPNG(){const source=svgMarkup(),blob=new Blob([source],{type:'image/svg+xml'}),url=URL.createObjectURL(blob),img=new Image();img.onload=()=>{const canvas=document.createElement('canvas');canvas.width=board.clientWidth*2;canvas.height=board.clientHeight*2;const ctx=canvas.getContext('2d');ctx.scale(2,2);ctx.drawImage(img,0,0,board.clientWidth,board.clientHeight);URL.revokeObjectURL(url);canvas.toBlob(png=>download(png,'swertres-board.png'),'image/png')};img.onerror=()=>{URL.revokeObjectURL(url);alert('PNG export failed in this browser.')};img.src=url}
  function updateResult(){
    const value=$('resultInput').value.replace(/\D/g,'').slice(0,3);
    $('resultInput').value=value;
    $('lastDigit').textContent=value?value.slice(-1):'—';
    if(value.length===3){
      const start=Number(value.slice(-1));
      const ordered=Array.from({length:10},(_,i)=>String((start+i)%10));
      const slots=defaultNodes.map(n=>({x:n.x,y:n.y}));
      const byDigit=new Map(nodes.map(n=>[n.digit,n]));
      nodes=ordered.map((digit,i)=>{
        const existing=byDigit.get(digit)||{id:'n'+digit,digit};
        return {...existing,digit,x:slots[i].x,y:slots[i].y};
      });
      connections=[];
      connectFrom=null;
      selectedDigit=String(start);
      $('selectedDigit').value=selectedDigit;
      $('statusText').textContent='Result changed: digit boxes rearranged from '+start+' to '+((start+9)%10)+'. All colored lines cleared.';
    } else if(value.length){
      selectedDigit=value.slice(-1);
      $('selectedDigit').value=selectedDigit;
    }
    $('selectedDigit').value='0';
  render();
  }
  colors.forEach(color=>{const b=document.createElement('button');b.className='swatch';b.style.background=color;b.dataset.color=color;b.title=color;b.addEventListener('click',()=>setColor(color));$('palette').appendChild(b)});
  [...'0123456789'].forEach(d=>{const o=document.createElement('option');o.value=d;o.textContent=d;$('selectedDigit').appendChild(o)});
  $('selectedDigit').value=selectedDigit;setColor(activeColor);render();
  $('resultInput').addEventListener('input',updateResult);$('applyDigit').addEventListener('click',()=>{selectedDigit=$('selectedDigit').value;render()});$('connectMode').addEventListener('click',setConnectMode);$('clearLines').addEventListener('click',()=>{connections=[];render()});$('useCustom').addEventListener('click',()=>setColor($('customColor').value));$('customColor').addEventListener('input',e=>setColor(e.target.value));$('exportJson').addEventListener('click',exportJSON);$('saveJsonTop').addEventListener('click',exportJSON);$('exportSvg').addEventListener('click',exportSVG);$('exportPng').addEventListener('click',exportPNG);$('importJson').addEventListener('click',()=>$('jsonFile').click());$('jsonFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{importData(JSON.parse(await f.text()))}catch(err){alert(err.message)}e.target.value=''});
  $('resetBtn').addEventListener('click',()=>{if(!confirm('Reset positions and remove all connections?'))return;nodes=structuredClone(defaultNodes);connections=[];selectedDigit='5';$('selectedDigit').value='5';$('resultInput').value='165';$('lastDigit').textContent='5';connectMode=false;connectFrom=null;$('connectMode').classList.remove('primary');$('connectMode').textContent='＋ Connect';render()});
  $('addDigit').addEventListener('click',()=>{const value=prompt('Enter a 3-digit 3D result:');if(value===null)return;if(!/^\d{3}$/.test(value.trim())){alert('Please enter exactly 3 digits.');return}$('resultInput').value=value.trim();updateResult()});
  new ResizeObserver(()=>renderLines()).observe(board);
})();
