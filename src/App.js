// src/App.js
import React, { createContext, useContext, useReducer, useState } from "react";

/* -------- Contexto e Reducer -------- */
const TarefasContext = createContext();

function tarefasReducer(state, action) {
  switch (action.type) {
    case "ADICIONAR":
      return [
        ...state,
        { id: Date.now() + Math.random(), nome: action.nome, concluida: false },
      ];
    case "TOGGLE":
      return state.map((t) =>
        t.id === action.id ? { ...t, concluida: !t.concluida } : t
      );
    case "REMOVER":
      return state.filter((t) => t.id !== action.id);
    default:
      return state;
  }
}

function TarefasProvider({ children }) {
  const [tarefas, dispatch] = useReducer(tarefasReducer, []);
  return (
    <TarefasContext.Provider value={{ tarefas, dispatch }}>
      {children}
    </TarefasContext.Provider>
  );
}

function useTarefas() {
  const ctx = useContext(TarefasContext);
  if (!ctx) throw new Error("useTarefas deve ser usado dentro de TarefasProvider");
  return ctx;
}

/* -------- Componente Tarefa -------- */
function Tarefa({ tarefa }) {
  const { dispatch } = useTarefas();

  return (
    <li style={{ marginBottom: 8 }}>
      <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
        <input
          type="checkbox"
          checked={tarefa.concluida}
          onChange={() => dispatch({ type: "TOGGLE", id: tarefa.id })}
        />
        <span style={{ textDecoration: tarefa.concluida ? "line-through" : "none" }}>
          {tarefa.nome}
        </span>
        <button
          onClick={() => dispatch({ type: "REMOVER", id: tarefa.id })}
          style={{ marginLeft: "auto", padding: "4px 8px" }}
          aria-label={`Remover ${tarefa.nome}`}
        >
          Remover
        </button>
      </label>
    </li>
  );
}

/* -------- Componente ListaDeTarefas -------- */
function ListaDeTarefas({ filtro }) {
  const { tarefas } = useTarefas();

  const tarefasFiltradas = tarefas.filter((tarefa) => {
    if (filtro === "concluidas") return tarefa.concluida;
    if (filtro === "pendentes") return !tarefa.concluida;
    return true; // "todas"
  });

  return (
    <div>
      {tarefasFiltradas.length > 0 ? (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {tarefasFiltradas.map((t) => (
            <Tarefa key={t.id} tarefa={t} />
          ))}
        </ul>
      ) : (
        <p>Nenhuma tarefa encontrada.</p>
      )}
    </div>
  );
}

/* -------- Conteúdo principal que usa o contexto -------- */
function AppContent() {
  const { dispatch } = useTarefas();
  const [entrada, setEntrada] = useState("");
  const [filtro, setFiltro] = useState("todas");

  function adicionarTarefa() {
    if (entrada.trim() === "") return;
    dispatch({ type: "ADICIONAR", nome: entrada.trim() });
    setEntrada("");
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") adicionarTarefa();
  }

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", padding: 16 }}>
      <h1 style={{ textAlign: "center" }}>Gerenciador de Tarefas</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          type="text"
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Digite uma tarefa..."
          style={{ flex: 1, padding: 8 }}
        />
        <button onClick={adicionarTarefa} style={{ padding: "8px 12px" }}>
          Adicionar
        </button>
      </div>

      <div style={{ marginBottom: 16, display: "flex", gap: 8 }}>
        <button onClick={() => setFiltro("todas")} aria-pressed={filtro === "todas"}>
          Todas
        </button>
        <button
          onClick={() => setFiltro("concluidas")}
          aria-pressed={filtro === "concluidas"}
        >
          Concluídas
        </button>
        <button
          onClick={() => setFiltro("pendentes")}
          aria-pressed={filtro === "pendentes"}
        >
          Pendentes
        </button>
      </div>

      <ListaDeTarefas filtro={filtro} />
    </div>
  );
}

/* -------- Export default App (provider envolve o conteúdo) -------- */
export default function App() {
  return (
    <TarefasProvider>
      <AppContent />
    </TarefasProvider>
  );
}
