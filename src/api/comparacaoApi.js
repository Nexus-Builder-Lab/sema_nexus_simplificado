import { getDocumentos } from '../repositories/demoStore.js';
import { criarErroApi } from './httpClient.js';

function linhasDe(texto) {
  return String(texto ?? '')
    .split(/\r?\n/)
    .map((l) => l.trimEnd());
}

// Diff LCS simples em JS puro para comparação determinística no navegador.
function calcularDiffLinhas(linhasA, linhasB) {
  const a = linhasA.slice(0, 300);
  const b = linhasB.slice(0, 300);
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));

  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const diff = [];
  let i = 0;
  let j = 0;
  let iguais = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      diff.push({ tipo: 'IGUAL', texto: a[i], linhaA: i + 1, linhaB: j + 1 });
      iguais += 1;
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      diff.push({ tipo: 'REMOVIDO', texto: a[i], linhaA: i + 1, linhaB: null });
      i += 1;
    } else {
      diff.push({ tipo: 'ADICIONADO', texto: b[j], linhaA: null, linhaB: j + 1 });
      j += 1;
    }
  }
  while (i < m) {
    diff.push({ tipo: 'REMOVIDO', texto: a[i], linhaA: i + 1, linhaB: null });
    i += 1;
  }
  while (j < n) {
    diff.push({ tipo: 'ADICIONADO', texto: b[j], linhaA: null, linhaB: j + 1 });
    j += 1;
  }
  const total = Math.max(1, m + n - iguais);
  return {
    diffLinhas: diff,
    similaridade: Math.round((iguais / total) * 1000) / 10,
    truncado: linhasA.length > 300 || linhasB.length > 300,
  };
}

function tokensDe(texto) {
  return new Set(
    String(texto ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4),
  );
}

export async function compararDocumentos(aId, bId) {
  if (Number(aId) === Number(bId)) {
    throw criarErroApi(400, 'Requisição inválida', 'Selecione dois documentos diferentes.');
  }
  const docs = getDocumentos();
  const docA = docs.find((d) => d.id === Number(aId));
  const docB = docs.find((d) => d.id === Number(bId));
  if (!docA || !docB) throw criarErroApi(404, 'Não encontrado', 'Documento não encontrado.');

  const { diffLinhas, similaridade, truncado } = calcularDiffLinhas(
    linhasDe(docA.textoExtraido),
    linhasDe(docB.textoExtraido),
  );
  const tokA = tokensDe(docA.textoExtraido);
  const tokB = tokensDe(docB.textoExtraido);
  const intersecao = [...tokA].filter((t) => tokB.has(t));
  const uniao = new Set([...tokA, ...tokB]).size || 1;

  return {
    a: { id: docA.id, titulo: docA.titulo },
    b: { id: docB.id, titulo: docB.titulo },
    similaridade,
    similaridadeTermos: Math.round((intersecao.length / uniao) * 1000) / 10,
    truncado,
    diffLinhas,
    termosExclusivosA: [...tokA].filter((t) => !tokB.has(t)).slice(0, 15),
    termosExclusivosB: [...tokB].filter((t) => !tokA.has(t)).slice(0, 15),
    trechosSemelhantes: [],
    metadados: {
      titulo: { a: docA.titulo, b: docB.titulo },
      categoria: { a: docA.categoria, b: docB.categoria },
      tipo: { a: docA.tipo, b: docB.tipo },
      dataDocumento: { a: docA.dataDocumento, b: docB.dataDocumento },
      municipio: { a: docA.municipio?.nome, b: docB.municipio?.nome },
    },
  };
}

function extrairGrandezasPorRotulo(texto) {
  const mapa = new Map();
  for (const linha of linhasDe(texto)) {
    const m = /^([^:]{2,45}):\s*(.+)$/.exec(linha);
    if (!m) continue;
    const rotulo = m[1].trim();
    const valor = m[2].trim();
    const numMatch = /(?:R\$\s*)?([\d.,]+)\s*(ha|dias?|m³\/h|%)?/i.exec(valor);
    const num = numMatch ? Number(numMatch[1].replace(/\./g, '').replace(',', '.')) : null;
    const unidade = numMatch?.[2] || (valor.includes('R$') ? 'R$' : null);
    let categoria = null;
    if (/area|área/i.test(rotulo) || unidade === 'ha') categoria = 'AREA';
    else if (/prazo/i.test(rotulo) || /dias?/i.test(unidade ?? '')) categoria = 'PRAZO';
    else if (/vazao|vazão/i.test(rotulo)) categoria = 'VAZAO';
    else if (/multa|valor/i.test(rotulo) || unidade === 'R$') categoria = 'VALOR';
    else if (/data/i.test(rotulo)) categoria = 'DATA';
    if (categoria) {
      mapa.set(rotulo.toLowerCase(), { rotulo, valor, num: Number.isFinite(num) ? num : null, unidade, categoria });
    }
  }
  return mapa;
}

export async function explicarComparacao(aId, bId) {
  if (Number(aId) === Number(bId)) {
    throw criarErroApi(400, 'Requisição inválida', 'Selecione dois documentos diferentes.');
  }
  const docs = getDocumentos();
  const docA = docs.find((d) => d.id === Number(aId));
  const docB = docs.find((d) => d.id === Number(bId));
  if (!docA || !docB) throw criarErroApi(404, 'Não encontrado', 'Documento não encontrado.');

  const mapA = extrairGrandezasPorRotulo(docA.textoExtraido);
  const mapB = extrairGrandezasPorRotulo(docB.textoExtraido);
  const chaves = new Set([...mapA.keys(), ...mapB.keys()]);
  const grandezas = [];
  let iguais = 0;

  for (const ch of chaves) {
    const ga = mapA.get(ch);
    const gb = mapB.get(ch);
    if (ga && gb) {
      if (ga.valor === gb.valor) {
        iguais += 1;
      } else {
        const varAbs = ga.num != null && gb.num != null ? Math.round((gb.num - ga.num) * 100) / 100 : null;
        const varPct =
          varAbs != null && ga.num !== 0 ? Math.round((varAbs / ga.num) * 1000) / 10 : null;
        grandezas.push({
          categoria: gb.categoria,
          situacao: 'ALTERADO',
          rotuloA: ga.rotulo,
          valorA: ga.valor,
          rotuloB: gb.rotulo,
          valorB: gb.valor,
          variacaoAbsoluta: varAbs,
          variacaoPercentual: varPct,
          unidade: gb.unidade ?? ga.unidade,
        });
      }
    } else if (ga) {
      grandezas.push({
        categoria: ga.categoria,
        situacao: 'REMOVIDO',
        rotuloA: ga.rotulo,
        valorA: ga.valor,
        variacaoAbsoluta: null,
        variacaoPercentual: null,
        unidade: ga.unidade,
      });
    } else if (gb) {
      grandezas.push({
        categoria: gb.categoria,
        situacao: 'ADICIONADO',
        rotuloB: gb.rotulo,
        valorB: gb.valor,
        variacaoAbsoluta: null,
        variacaoPercentual: null,
        unidade: gb.unidade,
      });
    }
  }

  return {
    modo: 'DEMONSTRATIVO',
    resumoGeradoPorIa: false,
    modelo: null,
    resumo:
      grandezas.length > 0
        ? `Foram identificadas ${grandezas.length} alteração(ões) determinística(s) de grandezas entre os documentos. A síntese narrativa por Inteligência Artificial (Ollama / Claude) pertence à versão completa do SEMA Nexus e está desativada nesta edição demonstrativa na Vercel.`
        : 'Nenhuma variação numérica estruturada foi detectada entre os documentos. A síntese narrativa por IA está desativada nesta edição demonstrativa.',
    aviso: 'Tabela extraída localmente por regras determinísticas. Recurso de explicação por IA desativado na versão demonstrativa.',
    grandezas,
    grandezasIguais: iguais,
  };
}
