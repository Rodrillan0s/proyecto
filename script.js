function agregarRestriccion() {
  const div = document.getElementById("restricciones");
  const restr = document.createElement("div");
  restr.className = "restriccion";
  restr.innerHTML = `
    <input type="number" class="r_x1" value="1"> x₁ +
    <input type="number" class="r_x2" value="1"> x₂ ≤
    <input type="number" class="r_valor" value="10">
    <button type="button" onclick="this.parentNode.remove()">x</button>
  `;
  div.appendChild(restr);
}

function limpiarRestricciones() {
  document.getElementById("restricciones").innerHTML = "";
}

function resolver() {
  const c1 = parseFloat(document.getElementById("fo_x1").value);
  const c2 = parseFloat(document.getElementById("fo_x2").value);
  const modo = document.getElementById("optimizacion").value;

  // leer restricciones dinámicas
  const restricciones = [];
  document.querySelectorAll("#restricciones .restriccion").forEach(r => {
    const a = parseFloat(r.querySelector(".r_x1").value);
    const b = parseFloat(r.querySelector(".r_x2").value);
    const c = parseFloat(r.querySelector(".r_valor").value);
    if (!isNaN(a) && !isNaN(b) && !isNaN(c)) {
      restricciones.push({a,b,c});
    }
  });

  if (restricciones.length === 0) {
    alert("Debes ingresar al menos una restricción.");
    return;
  }

  // candidatos
  let puntos = [[0,0]];
  restricciones.forEach(res => {
    if (res.a !== 0) puntos.push([res.c/res.a, 0]);
    if (res.b !== 0) puntos.push([0, res.c/res.b]);
  });

  // intersecciones
  for (let i=0; i<restricciones.length; i++) {
    for (let j=i+1; j<restricciones.length; j++) {
      const r1=restricciones[i], r2=restricciones[j];
      const det = r1.a*r2.b - r2.a*r1.b;
      if (Math.abs(det)>1e-6) {
        const x=(r1.c*r2.b - r2.c*r1.b)/det;
        const y=(r1.a*r2.c - r2.a*r1.c)/det;
        if (x>=0 && y>=0) puntos.push([x,y]);
      }
    }
  }

  // factibles
  const factibles = puntos.filter(([x,y]) =>
    restricciones.every(res => res.a*x + res.b*y <= res.c+1e-6)
  );
  if (!factibles.length) { alert("No hay región factible."); return; }

  // evaluar Z
  const resultados = factibles.map(([x,y])=>({x,y,z:c1*x+c2*y}));
  const optimo = (modo==="max")
    ? resultados.reduce((a,b)=>a.z>b.z?a:b)
    : resultados.reduce((a,b)=>a.z<b.z?a:b);

  // graficar
  const trazas = [];
  restricciones.forEach((res,idx)=>{
    const p1=[0,res.c/res.b], p2=[res.c/res.a,0];
    if (isFinite(p1[1]) && isFinite(p2[0])) {
      trazas.push({x:[p1[0],p2[0]], y:[p1[1],p2[1]], mode:"lines", name:`Restricción ${idx+1}`});
    }
  });
  trazas.push({
    x: factibles.map(p=>p[0]).concat([factibles[0][0]]),
    y: factibles.map(p=>p[1]).concat([factibles[0][1]]),
    mode:"lines", fill:"toself", fillcolor:"rgba(0,200,100,0.2)", line:{color:"green"}, name:"Región factible"
  });
  trazas.push({
    x:[optimo.x], y:[optimo.y], mode:"markers+text", text:["Óptimo"], textposition:"top right",
    marker:{color:"red", size:12}, name:"Óptimo"
  });

  Plotly.newPlot("plot", trazas, {title:"Método Gráfico", xaxis:{title:"x₁"}, yaxis:{title:"x₂"}});

  // tabla
  const tbody=document.querySelector("#tabla-resultados tbody");
  tbody.innerHTML="";
  resultados.forEach((res,i)=>{
    const highlight=(Math.abs(res.x-optimo.x)<1e-6 && Math.abs(res.y-optimo.y)<1e-6)?' style="background:#cce5cc;"':"";
    tbody.innerHTML+=`<tr${highlight}><td>${i+1}</td><td>${res.x.toFixed(2)}</td><td>${res.y.toFixed(2)}</td><td>${res.z.toFixed(2)}</td></tr>`;
  });
  document.getElementById("resultado-z").innerText=`Óptimo en (x₁=${optimo.x.toFixed(2)}, x₂=${optimo.y.toFixed(2)}) → Z=${optimo.z.toFixed(2)}`;
}

/* Modal Integrantes */
function abrirModal() {
  document.getElementById("modalIntegrantes").style.display = "block";
}
function cerrarModal() {
  document.getElementById("modalIntegrantes").style.display = "none";
}
