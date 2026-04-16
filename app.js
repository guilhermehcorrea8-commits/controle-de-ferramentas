import { db } from "./firebaseConfig.js";
import {
  ref,
  push,
  get,
  remove,
  update,
} from "https://www.gstatic.com/firebasejs/12.12.0/firebase-database.js";

const aluno = document.getElementById("aluno");
const professor = document.getElementById("professor");
const ferramenta = document.getElementById("ferramenta");
const quantidade = document.getElementById("quantidade");
const lista = document.getElementById("lista");

let editandoId = null;

/* DATA */
function gerarData() {
  const d = new Date();
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}/${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(
    2,
    "0"
  )}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/* SALVAR */
document.getElementById("btnSalvar").onclick = async () => {
  if (
    !aluno.value ||
    !professor.value ||
    !ferramenta.value ||
    !quantidade.value
  ) {
    alert("Preencha tudo!");
    return;
  }

  const dados = {
    aluno: aluno.value,
    professor: professor.value,
    ferramenta: ferramenta.value,
    quantidade: Number(quantidade.value),
    data: gerarData(),
    status: "retirado",
  };

  try {
    if (editandoId) {
      await update(ref(db, "registros/" + editandoId), dados);
      editandoId = null;
    } else {
      await push(ref(db, "registros"), dados);
    }

    limpar();
    carregar();
  } catch (e) {
    alert("Erro!");
  }
};

/* LIMPAR */
document.getElementById("btnLimpar").onclick = limpar;

function limpar() {
  aluno.value = "";
  professor.value = "";
  ferramenta.value = "";
  quantidade.value = "";
  editandoId = null;

  const btn = document.getElementById("btnSalvar");
  btn.innerText = "Registrar";
  btn.style.background = "#1db954";
}

/* EXCLUIR */
window.excluir = async function (id) {
  if (!confirm("Excluir?")) return;
  await remove(ref(db, "registros/" + id));
  carregar();
};

/* EDITAR */
window.editar = function (id, r) {
  aluno.value = r.aluno;
  professor.value = r.professor;
  ferramenta.value = r.ferramenta;
  quantidade.value = r.quantidade;

  editandoId = id;

  // muda botão para modo edição
  const btn = document.getElementById("btnSalvar");
  btn.innerText = "Atualizar";
  btn.style.background = "#ff9800";
};

/* DEVOLVER */
window.devolver = async function (id) {
  await update(ref(db, "registros/" + id), {
    status: "devolvido",
  });
  carregar();
};

/* LISTAR */
async function carregar() {
  lista.innerHTML = "";

  const snapshot = await get(ref(db, "registros"));
  const dados = snapshot.val();

  if (!dados) {
    lista.innerHTML = "Sem dados";
    return;
  }

  let retirados = 0;
  let devolvidos = 0;

  const tabela = document.createElement("table");

  tabela.innerHTML = `
    <thead>
      <tr>
        <th onclick="ordenar(0)">Aluno</th>
        <th onclick="ordenar(1)">Professor</th>
        <th onclick="ordenar(2)">Ferramenta</th>
        <th onclick="ordenar(3)">Quantidade</th>
        <th onclick="ordenar(4)">Data</th>
        <th>Status</th>
        <th>Ações</th>
      </tr>
    </thead>
    <tbody></tbody>
  `;

  const tbody = tabela.querySelector("tbody");

  Object.entries(dados)
    .reverse()
    .forEach(([id, r]) => {
      if (r.status === "devolvido") {
        devolvidos++;
      } else {
        retirados++;
      }

      const tr = document.createElement("tr");

      if (r.status === "devolvido") {
        tr.classList.add("verde");
      } else {
        tr.classList.add("vermelho");
      }

      tr.innerHTML = `
      <td>${r.aluno}</td>
      <td>${r.professor}</td>
      <td>${r.ferramenta}</td>
      <td>${r.quantidade}</td>
      <td>${r.data}</td>
      <td>${r.status}</td>
      <td>
        <button onclick='editar("${id}", ${JSON.stringify(r)})'>Editar</button>
        <button onclick="excluir('${id}')" class="btn-danger">Excluir</button>
        ${
          r.status !== "devolvido"
            ? `<button onclick="devolver('${id}')">Devolver</button>`
            : "✔"
        }
      </td>
    `;

      tbody.appendChild(tr);
    });

  lista.appendChild(tabela);

  /* DASHBOARD */
  document.getElementById("painel").innerHTML = `
    🔴 Em uso: ${retirados} | 🟢 Devolvidas: ${devolvidos}
  `;
}

carregar();

/* BUSCA */
window.filtrar = function () {
  const termo = document.getElementById("busca").value.toLowerCase();
  document.querySelectorAll("tbody tr").forEach((tr) => {
    tr.style.display = tr.innerText.toLowerCase().includes(termo) ? "" : "none";
  });
};

/* ORDENAR */
window.ordenar = function (col) {
  const tbody = document.querySelector("tbody");
  const linhas = Array.from(tbody.rows);

  linhas.sort((a, b) =>
    a.cells[col].innerText.localeCompare(b.cells[col].innerText)
  );

  linhas.forEach((l) => tbody.appendChild(l));
};

/* EXPORTAR CSV */
window.exportarCSV = function () {
  let csv = "Aluno,Professor,Ferramenta,Quantidade,Data,Status\n";

  document.querySelectorAll("tbody tr").forEach((tr) => {
    const cols = tr.querySelectorAll("td");
    csv += `${cols[0].innerText},${cols[1].innerText},${cols[2].innerText},${cols[3].innerText},${cols[4].innerText},${cols[5].innerText}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "controle_ferramentas.csv";
  link.click();
};
