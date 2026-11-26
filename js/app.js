(() => {
  const $ = id => document.getElementById(id);

  const leerNombres = txt => txt.split(/[\n,]/).map(s => s.trim()).filter(Boolean);

  // "A = B" (ambos sentidos) o "A -> B" (solo A no regala a B)
  function leerExclusiones(txt, nombres) {
    const set = new Set();
    for (const linea of txt.split('\n').map(s => s.trim()).filter(Boolean)) {
      const ambos = linea.includes('=');
      const [a, b] = linea.split(ambos ? '=' : '->').map(s => s.trim());
      if (!b || !nombres.includes(a) || !nombres.includes(b)) {
        throw new Error(`Exclusión no válida: "${linea}". Usa nombres de la lista con "A = B" o "A -> B".`);
      }
      set.add(a + '|' + b);
      if (ambos) set.add(b + '|' + a);
    }
    return set;
  }

  function fila(nombre, url) {
    const li = document.createElement('li');

    const n = document.createElement('span');
    n.className = 'nombre';
    n.textContent = nombre;

    const msg = `Hola ${nombre} 🎁 Ya salió el sorteo del intercambio navideño. Abre tu link privado para ver a quién le regalas (no lo compartas): ${url}`;

    const wa = document.createElement('a');
    wa.className = 'btn btn-wa';
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(msg);
    wa.textContent = '📲 WhatsApp';

    const cp = document.createElement('button');
    cp.type = 'button';
    cp.className = 'btn btn-cp';
    cp.textContent = '🔗 Copiar link';
    cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(url); cp.textContent = '✅ Copiado'; }
      catch { cp.textContent = '✗ No se pudo'; }
      setTimeout(() => { cp.textContent = '🔗 Copiar link'; }, 2000);
    });

    const acciones = document.createElement('div');
    acciones.className = 'btn-acciones';
    acciones.append(wa, cp);

    li.append(n, acciones);
    return li;
  }

  async function sortear(e) {
    e.preventDefault();
    $('error').textContent = '';
    try {
      const nombres = leerNombres($('nombres').value);
      if (nombres.length < 3) throw new Error('Se necesitan al menos 3 participantes.');
      if (new Set(nombres.map(n => n.toLowerCase())).size !== nombres.length) {
        throw new Error('Hay nombres repetidos. Agrega una inicial o apellido para distinguirlos.');
      }
      const res = Sorteo.sortear(nombres, leerExclusiones($('excl').value, nombres));
      if (!res) throw new Error('Con esas exclusiones no hay un sorteo válido. Quita alguna e intenta de nuevo.');

      const extra = { presupuesto: $('presupuesto').value.trim(), fecha: $('fecha').value };
      const base = location.href.split('#')[0];
      const lista = $('lista'); lista.replaceChildren();
      for (const de of nombres) {
        lista.append(fila(de, base + '#' + await Cifrado.cifrar({ de, a: res[de], ...extra })));
      }
      $('resultados').hidden = false;
      $('resultados').scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      $('error').textContent = err.message;
    }
  }

  async function mostrarResultado() {
    $('vista-org').hidden = true; $('vista-res').hidden = false;
    try {
      const d = await Cifrado.descifrar(location.hash);
      $('saludo').textContent = `Hola, ${d.de}`;
      $('msg-res').textContent = 'Tu resultado del intercambio está listo. Ábrelo cuando nadie esté mirando tu pantalla.';
      $('a-quien').textContent = d.a;
      const partes = [];
      if (d.presupuesto) partes.push(`Presupuesto: ${d.presupuesto}`);
      if (d.fecha) partes.push(`Fecha: ${new Date(d.fecha + 'T00:00').toLocaleDateString('es-MX', { dateStyle: 'long' })}`);
      $('detalles').textContent = partes.join('. ');
      $('revelar').addEventListener('click', () => { $('revelar').hidden = true; $('etiqueta').hidden = false; });
    } catch {
      $('saludo').textContent = 'Este link no funciona';
      $('msg-res').textContent = 'Está incompleto o dañado. Pídele a quien organiza que te lo mande de nuevo.';
      $('revelar').hidden = true;
    }
  }

  if (location.hash.includes('d=')) mostrarResultado();
  else {
    if (location.protocol === 'file:') $('aviso').hidden = false;
    $('form').addEventListener('submit', sortear);
  }
})();
