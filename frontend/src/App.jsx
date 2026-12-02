import { useEffect, useState } from "react";
import "./App.css";
import logoPowerFit from "./assets/logo.png";
import InicioExtras from "./components/InicioExtras";

import { fazerLogin } from "./services/authService";
import {
  listarAlunos,
  cadastrarAluno,
  atualizarAluno,
  excluirAluno,
} from "./services/alunoService";
import { listarMeusTreinos } from "./services/meusTreinosService";
import { trocarSenha } from "./services/contaService";
import {
  enviarComentario,
  listarMeusComentarios,
  listarComentarios,
  marcarComentarioLido,
} from "./services/comentarioService";

import {
  listarExercicios,
  cadastrarExercicio,
  atualizarExercicio,
  excluirExercicio,
} from "./services/exercicioService";

import {
  listarTreinos,
  cadastrarTreino,
  listarExerciciosDoTreino,
  adicionarExercicioAoTreino,
  excluirTreino,
  removerExercicioDoTreino,
  listarAlunosDoTreino,
  atribuirTreinoAoAluno,
  removerTreinoDoAluno,
} from "./services/treinoService";

import {
  listarAnamneses,
  cadastrarAnamnese,
  atualizarAnamnese,
  excluirAnamnese,
} from "./services/anamneseService";

import {
  listarAvaliacoes,
  cadastrarAvaliacao,
  atualizarAvaliacao,
  excluirAvaliacao,
} from "./services/avaliacaoService";

function formatarDataHora(valor) {
  if (!valor) return "";

  return new Date(valor).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function App() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const [autenticado, setAutenticado] = useState(
    Boolean(
      localStorage.getItem("token") && localStorage.getItem("tipo")
    )
  );

  // Perfil do usuário logado (PERSONAL ou ALUNO)
  const [tipoUsuario, setTipoUsuario] = useState(
    localStorage.getItem("tipo") || ""
  );
  const [nomeUsuario, setNomeUsuario] = useState(
    localStorage.getItem("nome") || ""
  );

  // Navegação da área do aluno
  const [paginaAluno, setPaginaAluno] = useState("Início");
  const [menuAberto, setMenuAberto] = useState(false);
  const [treinoEscolhidoId, setTreinoEscolhidoId] = useState("");

  // Comentários (aluno)
  const [tipoComentario, setTipoComentario] = useState("EVOLUCAO");
  const [textoComentario, setTextoComentario] = useState("");
  const [meusComentarios, setMeusComentarios] = useState([]);
  const [carregandoComentarios, setCarregandoComentarios] = useState(false);
  const [enviandoComentario, setEnviandoComentario] = useState(false);
  const [erroComentario, setErroComentario] = useState("");
  const [mensagemComentario, setMensagemComentario] = useState("");

  // Comentários (Personal)
  const [comentariosRecebidos, setComentariosRecebidos] = useState([]);
  const [carregandoRecebidos, setCarregandoRecebidos] = useState(false);
  const [erroRecebidos, setErroRecebidos] = useState("");
  const [filtroComentarios, setFiltroComentarios] = useState("TODOS");

  // Troca de senha do aluno (opcional)
  const [avisoTrocaSenha, setAvisoTrocaSenha] = useState(
    localStorage.getItem("tipo") === "ALUNO" &&
      localStorage.getItem("precisaTrocarSenha") === "true"
  );
  const [modalSenhaAberto, setModalSenhaAberto] = useState(false);
  const [senhaAtualConta, setSenhaAtualConta] = useState("");
  const [novaSenhaConta, setNovaSenhaConta] = useState("");
  const [confirmarSenhaConta, setConfirmarSenhaConta] = useState("");
  const [erroSenha, setErroSenha] = useState("");
  const [mensagemSenha, setMensagemSenha] = useState("");
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [mostrarSenhas, setMostrarSenhas] = useState(false);

  // Área do aluno (somente leitura)
  const [meusTreinos, setMeusTreinos] = useState([]);
  const [dadosAlunoLogado, setDadosAlunoLogado] = useState(null);
  const [carregandoMeusTreinos, setCarregandoMeusTreinos] =
    useState(false);
  const [erroMeusTreinos, setErroMeusTreinos] = useState("");

  const [pagina, setPagina] = useState("Início");

  // Controle de edição da Anamnese
const [anamneseEditando, setAnamneseEditando] = useState(null);

// Controle de edição da Avaliação Física
const [avaliacaoEditando, setAvaliacaoEditando] = useState(null);

  // Alunos
  const [alunos, setAlunos] = useState([]);
  const [carregandoAlunos, setCarregandoAlunos] = useState(false);
  const [erroAlunos, setErroAlunos] = useState("");
  const [mensagemAlunos, setMensagemAlunos] = useState("");
  const [salvandoAluno, setSalvandoAluno] = useState(false);
  const [nomeAluno, setNomeAluno] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [telefoneAluno, setTelefoneAluno] = useState("");
  const [objetivoAluno, setObjetivoAluno] = useState("");
  const [alunoEditandoId, setAlunoEditandoId] = useState(null);
  const [emailAluno, setEmailAluno] = useState("");

  // Exercícios
  const [exercicios, setExercicios] = useState([]);
  const [carregandoExercicios, setCarregandoExercicios] = useState(false);
  const [erroExercicios, setErroExercicios] = useState("");
  const [mensagemExercicios, setMensagemExercicios] = useState("");
  const [salvandoExercicio, setSalvandoExercicio] = useState(false);
  const [nomeExercicio, setNomeExercicio] = useState("");
  const [descricaoExercicio, setDescricaoExercicio] = useState("");
  const [grupoMuscular, setGrupoMuscular] = useState("");
  const [categoriaExercicio, setCategoriaExercicio] = useState("");
  const [exercicioEditandoId, setExercicioEditandoId] = useState(null);

  // Treinos
  const [treinos, setTreinos] = useState([]);
  const [carregandoTreinos, setCarregandoTreinos] = useState(false);
  const [erroTreinos, setErroTreinos] = useState("");
  const [mensagemTreinos, setMensagemTreinos] = useState("");
  const [salvandoTreino, setSalvandoTreino] = useState(false);
  const [nomeTreino, setNomeTreino] = useState("");
  const [descricaoTreino, setDescricaoTreino] = useState("");
  const [treinoSelecionado, setTreinoSelecionado] = useState(null);
  const [treinoAtribuindoId, setTreinoAtribuindoId] = useState(null);
  const [alunosDoTreino, setAlunosDoTreino] = useState([]);
  const [alunoParaAtribuir, setAlunoParaAtribuir] = useState("");
  const [salvandoAtribuicao, setSalvandoAtribuicao] = useState(false);
  const [exerciciosDoTreino, setExerciciosDoTreino] = useState([]);
  const [carregandoExerciciosTreino, setCarregandoExerciciosTreino] =
    useState(false);
  const [erroExerciciosTreino, setErroExerciciosTreino] = useState("");
  const [salvandoExercicioTreino, setSalvandoExercicioTreino] =
    useState(false);
  const [exercicioSelecionado, setExercicioSelecionado] = useState("");
  const [series, setSeries] = useState("3");
  const [repeticoes, setRepeticoes] = useState("12");
  const [carga, setCarga] = useState("");
  const [intervalo, setIntervalo] = useState("60");
  const [observacoesExercicio, setObservacoesExercicio] = useState("");
  const [ordem, setOrdem] = useState("1");

  // Anamnese
  const [alunoAnamneseSelecionado, setAlunoAnamneseSelecionado] = useState("");
  const [anamneses, setAnamneses] = useState([]);
  const [carregandoAnamnese, setCarregandoAnamnese] = useState(false);
  const [salvandoAnamnese, setSalvandoAnamnese] = useState(false);
  const [erroAnamnese, setErroAnamnese] = useState("");
  const [mensagemAnamnese, setMensagemAnamnese] = useState("");

  const [objetivoAnamnese, setObjetivoAnamnese] = useState("");
  const [historicoAtividade, setHistoricoAtividade] = useState("");
  const [restricoesAnamnese, setRestricoesAnamnese] = useState("");
  const [observacoesAnamnese, setObservacoesAnamnese] = useState("");

  // Avaliação Física
  const [alunoAvaliacaoSelecionado, setAlunoAvaliacaoSelecionado] = useState("");
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [carregandoAvaliacao, setCarregandoAvaliacao] = useState(false);
  const [salvandoAvaliacao, setSalvandoAvaliacao] = useState(false);
  const [erroAvaliacao, setErroAvaliacao] = useState("");
  const [mensagemAvaliacao, setMensagemAvaliacao] = useState("");

  const [peso, setPeso] = useState("");
  const [altura, setAltura] = useState("");
  const [percentualGordura, setPercentualGordura] = useState("");
  const [braco, setBraco] = useState("");
  const [cintura, setCintura] = useState("");
  const [quadril, setQuadril] = useState("");
  const [coxa, setCoxa] = useState("");
  const [observacoesAvaliacao, setObservacoesAvaliacao] = useState("");

  // Menu
const paginas = [
  { nome: "Início", icone: "⌂" },
  { nome: "Alunos", icone: "♙" },
  { nome: "Exercícios", icone: "✚" },
  { nome: "Treinos", icone: "▤" },
  { nome: "Anamnese", icone: "▧" },
  { nome: "Avaliação Física", icone: "⚖" },
  { nome: "Comentários", icone: "✉" },
];

  // Login
  async function handleLogin(event) {
    event.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      const dados = await fazerLogin(email, senha);

      if (!dados.token) {
        throw new Error("A API não retornou o token esperado.");
      }

      // Tipo do usuário: vem na resposta ou, se não vier, do próprio token
      let tipo = dados.usuario?.tipo;

      if (!tipo) {
        try {
          const payload = dados.token.split(".")[1];
          const json = atob(
            payload.replace(/-/g, "+").replace(/_/g, "/")
          );
          tipo = JSON.parse(json).tipo;
        } catch {
          tipo = "";
        }
      }

      if (!tipo) {
        throw new Error("Não foi possível identificar o perfil do usuário.");
      }

      const nome = dados.usuario?.nome || "";

      localStorage.setItem("token", dados.token);
      localStorage.setItem("tipo", tipo);
      localStorage.setItem("nome", nome);

      const precisaTrocar = dados.usuario?.precisaTrocarSenha === true;
      localStorage.setItem("precisaTrocarSenha", String(precisaTrocar));

      setAvisoTrocaSenha(tipo === "ALUNO" && precisaTrocar);
      setMensagemSenha("");

      setTipoUsuario(tipo);
      setNomeUsuario(nome);
      setAutenticado(true);
      setPagina("Início");
    } catch (error) {
      setErro(error.message || "Não foi possível realizar o login.");
    } finally {
      setCarregando(false);
    }
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("tipo");
    localStorage.removeItem("nome");
    localStorage.removeItem("precisaTrocarSenha");

    setAvisoTrocaSenha(false);
    setModalSenhaAberto(false);
    setMensagemSenha("");
    setPaginaAluno("Início");
    setTreinoEscolhidoId("");
    setMeusComentarios([]);
    setComentariosRecebidos([]);
    setTextoComentario("");
    setMensagemComentario("");
    setErroComentario("");

    setTipoUsuario("");
    setNomeUsuario("");
    setMeusTreinos([]);
    setDadosAlunoLogado(null);
    setErroMeusTreinos("");

    setAutenticado(false);
    setEmail("");
    setSenha("");
    setErro("");

    setAlunos([]);
    setExercicios([]);
    setTreinos([]);
    setExerciciosDoTreino([]);
    setTreinoSelecionado(null);

    setAnamneses([]);
    setAlunoAnamneseSelecionado("");

    setPagina("Início");
  }

  // Alunos
  async function carregarAlunos() {
    setCarregandoAlunos(true);
    setErroAlunos("");

    try {
      const dados = await listarAlunos();

      setAlunos(
        Array.isArray(dados) ? dados : dados.alunos || []
      );
    } catch (error) {
      setErroAlunos(
        error.message || "Não foi possível carregar os alunos."
      );
    } finally {
      setCarregandoAlunos(false);
    }
  }

  // Carregar avaliações físicas de um aluno
async function carregarAvaliacoes(alunoId) {
  if (!alunoId) {
    setAvaliacoes([]);
    return;
  }

  setCarregandoAvaliacao(true);
  setErroAvaliacao("");

  try {
    const dados = await listarAvaliacoes(alunoId);
    setAvaliacoes(dados.avaliacoes || []);
  } catch (error) {
    setErroAvaliacao(
      error.message || "Não foi possível carregar as avaliações."
    );
  } finally {
    setCarregandoAvaliacao(false);
  }
}

async function handleCadastrarAvaliacao(event) {
  event.preventDefault();

  if (!alunoAvaliacaoSelecionado) {
    setErroAvaliacao("Selecione um aluno.");
    return;
  }

  setErroAvaliacao("");
  setMensagemAvaliacao("");
  setSalvandoAvaliacao(true);

  try {
    const dados = {
      peso: peso === "" ? null : Number(peso),
      altura: altura === "" ? null : Number(altura),
      percentualGordura:
        percentualGordura === "" ? null : Number(percentualGordura),
      braco: braco === "" ? null : Number(braco),
      cintura: cintura === "" ? null : Number(cintura),
      quadril: quadril === "" ? null : Number(quadril),
      coxa: coxa === "" ? null : Number(coxa),
      observacoes: observacoesAvaliacao.trim(),
    };

    const estavaEditando = Boolean(avaliacaoEditando);
    let resposta;

    if (avaliacaoEditando) {
      resposta = await atualizarAvaliacao(
        alunoAvaliacaoSelecionado,
        avaliacaoEditando,
        dados
      );
    } else {
      resposta = await cadastrarAvaliacao(
        alunoAvaliacaoSelecionado,
        dados
      );
    }

    cancelarEdicaoAvaliacao();

    setMensagemAvaliacao(
      resposta.message ||
        (estavaEditando
          ? "Avaliação física atualizada com sucesso!"
          : "Avaliação física cadastrada com sucesso!")
    );

    await carregarAvaliacoes(alunoAvaliacaoSelecionado);
  } catch (error) {
    setErroAvaliacao(
      error.message || "Não foi possível salvar a avaliação."
    );
  } finally {
    setSalvandoAvaliacao(false);
  }
}

function iniciarEdicaoAvaliacao(avaliacao) {
  setAvaliacaoEditando(avaliacao.id);

  setPeso(avaliacao.peso ?? "");
  setAltura(avaliacao.altura ?? "");
  setPercentualGordura(avaliacao.percentualGordura ?? "");
  setBraco(avaliacao.braco ?? "");
  setCintura(avaliacao.cintura ?? "");
  setQuadril(avaliacao.quadril ?? "");
  setCoxa(avaliacao.coxa ?? "");
  setObservacoesAvaliacao(avaliacao.observacoes || "");

  setMensagemAvaliacao("");
  setErroAvaliacao("");
}

function cancelarEdicaoAvaliacao() {
  setAvaliacaoEditando(null);

  setPeso("");
  setAltura("");
  setPercentualGordura("");
  setBraco("");
  setCintura("");
  setQuadril("");
  setCoxa("");
  setObservacoesAvaliacao("");
}

async function handleExcluirAvaliacao(avaliacaoId) {
  const confirmar = window.confirm(
    "Deseja realmente excluir esta avaliação física?"
  );

  if (!confirmar) return;

  try {
    setErroAvaliacao("");
    setMensagemAvaliacao("");

    await excluirAvaliacao(
      alunoAvaliacaoSelecionado,
      avaliacaoId
    );

    setMensagemAvaliacao("Avaliação excluída com sucesso!");

    await carregarAvaliacoes(alunoAvaliacaoSelecionado);
  } catch (error) {
    setErroAvaliacao(
      error.message || "Não foi possível excluir a avaliação."
    );
  }
}

  function limparFormularioAluno() {
    setNomeAluno("");
    setEmailAluno("");
    setDataNascimento("");
    setTelefoneAluno("");
    setObjetivoAluno("");
  }

  function iniciarEdicaoAluno(aluno) {
    setErroAlunos("");
    setMensagemAlunos("");

    setAlunoEditandoId(aluno.id);
    setNomeAluno(aluno.nome || "");
    setEmailAluno(aluno.usuario?.email || "");
    // input type="date" exige o formato yyyy-mm-dd
    setDataNascimento(
      aluno.dataNascimento ? aluno.dataNascimento.slice(0, 10) : ""
    );
    setTelefoneAluno(aluno.telefone || "");
    setObjetivoAluno(aluno.objetivo || "");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelarEdicaoAluno() {
    setAlunoEditandoId(null);
    limparFormularioAluno();
    setErroAlunos("");
    setMensagemAlunos("");
  }

  async function handleCadastrarAluno(event) {
    event.preventDefault();

    setErroAlunos("");
    setMensagemAlunos("");
    setSalvandoAluno(true);

    try {
      if (alunoEditandoId) {
        // Edição: envia todos os campos para permitir limpar valores
        const dadosEdicao = await atualizarAluno(alunoEditandoId, {
          nome: nomeAluno.trim(),
          ...(emailAluno.trim() && { email: emailAluno.trim() }),
          dataNascimento: dataNascimento || null,
          telefone: telefoneAluno.trim(),
          objetivo: objetivoAluno.trim(),
        });

        setAlunoEditandoId(null);
        limparFormularioAluno();
        setMensagemAlunos(
          dadosEdicao.message || "Dados do aluno atualizados com sucesso!"
        );
      } else {
        const novoAluno = {
          nome: nomeAluno.trim(),
          email: emailAluno.trim(),
          ...(dataNascimento && { dataNascimento }),
          ...(telefoneAluno.trim() && {
            telefone: telefoneAluno.trim(),
          }),
          ...(objetivoAluno.trim() && {
            objetivo: objetivoAluno.trim(),
          }),
        };

        await cadastrarAluno(novoAluno);

        limparFormularioAluno();
        setMensagemAlunos(
          "Aluno cadastrado com sucesso! A senha inicial de acesso é 123."
        );
      }

      await carregarAlunos();
    } catch (error) {
      setErroAlunos(
        error.message ||
          (alunoEditandoId
            ? "Não foi possível atualizar o aluno."
            : "Não foi possível cadastrar o aluno.")
      );
    } finally {
      setSalvandoAluno(false);
    }
  }

  async function handleExcluirAluno(aluno) {
    const confirmar = window.confirm(
      `Deseja realmente excluir a matrícula de "${aluno.nome}"?\n\n` +
        "Isso também remove a conta de acesso, anamneses, avaliações e treinos deste aluno. " +
        "Essa ação não pode ser desfeita."
    );

    if (!confirmar) return;

    setErroAlunos("");
    setMensagemAlunos("");

    try {
      const dados = await excluirAluno(aluno.id);

      if (alunoEditandoId === aluno.id) {
        setAlunoEditandoId(null);
        limparFormularioAluno();
      }

      setMensagemAlunos(
        dados.message || "Matrícula excluída com sucesso."
      );

      await carregarAlunos();
    } catch (error) {
      setErroAlunos(
        error.message || "Não foi possível excluir a matrícula."
      );
    }
  }

  // Exercícios
  async function carregarExercicios() {
    setCarregandoExercicios(true);
    setErroExercicios("");

    try {
      const dados = await listarExercicios();

      setExercicios(
        Array.isArray(dados) ? dados : dados.exercicios || []
      );
    } catch (error) {
      setErroExercicios(
        error.message || "Não foi possível carregar os exercícios."
      );
    } finally {
      setCarregandoExercicios(false);
    }
  }

  function limparFormularioExercicio() {
    setNomeExercicio("");
    setDescricaoExercicio("");
    setGrupoMuscular("");
    setCategoriaExercicio("");
  }

  function iniciarEdicaoExercicio(exercicio) {
    setErroExercicios("");
    setMensagemExercicios("");

    setExercicioEditandoId(exercicio.id);
    setNomeExercicio(exercicio.nome || "");
    setGrupoMuscular(exercicio.grupoMuscular || "");
    setCategoriaExercicio(exercicio.categoria || "");
    setDescricaoExercicio(exercicio.descricao || "");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelarEdicaoExercicio() {
    setExercicioEditandoId(null);
    limparFormularioExercicio();
    setErroExercicios("");
    setMensagemExercicios("");
  }

  async function handleCadastrarExercicio(event) {
    event.preventDefault();

    setErroExercicios("");
    setMensagemExercicios("");
    setSalvandoExercicio(true);

    try {
      if (exercicioEditandoId) {
        // Edição: envia todos os campos para permitir limpar valores
        await atualizarExercicio(exercicioEditandoId, {
          nome: nomeExercicio.trim(),
          grupoMuscular: grupoMuscular.trim() || null,
          categoria: categoriaExercicio.trim() || null,
          descricao: descricaoExercicio.trim() || null,
        });

        setExercicioEditandoId(null);
        limparFormularioExercicio();
        setMensagemExercicios("Exercício atualizado com sucesso!");
      } else {
        const novoExercicio = {
          nome: nomeExercicio.trim(),

          ...(descricaoExercicio.trim() && {
            descricao: descricaoExercicio.trim(),
          }),

          ...(grupoMuscular.trim() && {
            grupoMuscular: grupoMuscular.trim(),
          }),

          ...(categoriaExercicio.trim() && {
            categoria: categoriaExercicio.trim(),
          }),
        };

        await cadastrarExercicio(novoExercicio);

        limparFormularioExercicio();
        setMensagemExercicios("Exercício cadastrado com sucesso!");
      }

      await carregarExercicios();
    } catch (error) {
      setErroExercicios(
        error.message ||
          (exercicioEditandoId
            ? "Não foi possível atualizar o exercício."
            : "Não foi possível cadastrar o exercício.")
      );
    } finally {
      setSalvandoExercicio(false);
    }
  }

  async function handleExcluirExercicio(exercicio) {
    const confirmar = window.confirm(
      `Deseja realmente excluir o exercício "${exercicio.nome}"?`
    );

    if (!confirmar) return;

    setErroExercicios("");
    setMensagemExercicios("");

    try {
      const dados = await excluirExercicio(exercicio.id);

      if (exercicioEditandoId === exercicio.id) {
        setExercicioEditandoId(null);
        limparFormularioExercicio();
      }

      setMensagemExercicios(
        dados.message || "Exercício excluído com sucesso."
      );

      await carregarExercicios();
    } catch (error) {
      setErroExercicios(
        error.message || "Não foi possível excluir o exercício."
      );
    }
  }

  // Treinos
  async function carregarTreinos() {
    setCarregandoTreinos(true);
    setErroTreinos("");

    try {
      const dados = await listarTreinos();

      const lista = Array.isArray(dados)
        ? dados
        : dados.treinos || [];

      setTreinos(lista);

      if (treinoSelecionado) {
        const atualizado = lista.find(
          (item) => item.id === treinoSelecionado.id
        );

        if (atualizado) {
          setTreinoSelecionado(atualizado);
        }
      }
    } catch (error) {
      setErroTreinos(
        error.message || "Não foi possível carregar os treinos."
      );
    } finally {
      setCarregandoTreinos(false);
    }
  }

  async function abrirTreino(treino) {
    setTreinoSelecionado(treino);
    setErroExerciciosTreino("");
    setMensagemTreinos("");
    setCarregandoExerciciosTreino(true);

    try {
      const dados = await listarExerciciosDoTreino(treino.id);

      setExerciciosDoTreino(
        Array.isArray(dados) ? dados : dados.exercicios || []
      );
    } catch (error) {
      setErroExerciciosTreino(
        error.message ||
          "Não foi possível carregar os exercícios deste treino."
      );

      setExerciciosDoTreino([]);
    } finally {
      setCarregandoExerciciosTreino(false);
    }
  }

  async function handleCadastrarTreino(event) {
    event.preventDefault();

    setErroTreinos("");
    setMensagemTreinos("");
    setSalvandoTreino(true);

    try {
            const dados = await cadastrarTreino({
        nome: nomeTreino.trim(),

        ...(descricaoTreino.trim() && {
          descricao: descricaoTreino.trim(),
        }),
      });

      setNomeTreino("");
      setDescricaoTreino("");

      setMensagemTreinos(
        dados.message || "Treino cadastrado com sucesso!"
      );

      await carregarTreinos();

      if (dados.treino) {
        await abrirTreino(dados.treino);
      }
    } catch (error) {
      setErroTreinos(
        error.message || "Não foi possível cadastrar o treino."
      );
    } finally {
      setSalvandoTreino(false);
    }
  }

  async function handleAdicionarExercicioTreino(event) {
    event.preventDefault();

    if (!treinoSelecionado) return;

    setErroExerciciosTreino("");
    setMensagemTreinos("");
    setSalvandoExercicioTreino(true);

    try {
      const payload = {
        exercicioId: Number(exercicioSelecionado),
        series: Number(series),
        repeticoes: Number(repeticoes),

        ...(carga !== "" && {
          carga: Number(carga),
        }),

        ...(intervalo !== "" && {
          intervalo: Number(intervalo),
        }),

        ...(observacoesExercicio.trim() && {
          observacoes: observacoesExercicio.trim(),
        }),

        ...(ordem !== "" && {
          ordem: Number(ordem),
        }),
      };

      const dados = await adicionarExercicioAoTreino(
        treinoSelecionado.id,
        payload
      );

      setMensagemTreinos(
        dados.message ||
          "Exercício adicionado ao treino com sucesso!"
      );

      setExercicioSelecionado("");
      setSeries("3");
      setRepeticoes("12");
      setCarga("");
      setIntervalo("60");
      setObservacoesExercicio("");

      setOrdem(String(exerciciosDoTreino.length + 2));

      await abrirTreino(treinoSelecionado);
      await carregarTreinos();
    } catch (error) {
      setErroExerciciosTreino(
        error.message || "Não foi possível adicionar o exercício."
      );
    } finally {
      setSalvandoExercicioTreino(false);
    }
  }

  async function carregarAlunosDoTreino(treinoId) {
    const dados = await listarAlunosDoTreino(treinoId);

    setAlunosDoTreino(
      Array.isArray(dados) ? dados : dados.atribuicoes || []
    );
  }

  async function abrirAtribuicao(treino) {
    if (treinoAtribuindoId === treino.id) {
      setTreinoAtribuindoId(null);
      return;
    }

    setErroTreinos("");
    setMensagemTreinos("");
    setTreinoAtribuindoId(treino.id);
    setAlunoParaAtribuir("");
    setAlunosDoTreino([]);

    try {
      await carregarAlunosDoTreino(treino.id);
    } catch (error) {
      setErroTreinos(
        error.message ||
          "Não foi possível carregar os alunos deste treino."
      );
    }
  }

  async function handleAtribuirTreino(treino) {
    if (!alunoParaAtribuir) {
      setErroTreinos("Selecione um aluno para atribuir o treino.");
      return;
    }

    setErroTreinos("");
    setMensagemTreinos("");
    setSalvandoAtribuicao(true);

    try {
      const dados = await atribuirTreinoAoAluno(
        treino.id,
        Number(alunoParaAtribuir)
      );

      setMensagemTreinos(
        dados.message || "Treino atribuído ao aluno com sucesso!"
      );
      setAlunoParaAtribuir("");

      await carregarAlunosDoTreino(treino.id);
      await carregarTreinos();
    } catch (error) {
      setErroTreinos(
        error.message || "Não foi possível atribuir o treino."
      );
    } finally {
      setSalvandoAtribuicao(false);
    }
  }

  async function handleRemoverAtribuicao(treino, aluno) {
    const confirmar = window.confirm(
      `Remover o treino "${treino.nome}" de ${aluno.nome}?`
    );

    if (!confirmar) return;

    setErroTreinos("");
    setMensagemTreinos("");

    try {
      const dados = await removerTreinoDoAluno(treino.id, aluno.id);

      setMensagemTreinos(
        dados.message || "Treino removido do aluno com sucesso."
      );

      await carregarAlunosDoTreino(treino.id);
      await carregarTreinos();
    } catch (error) {
      setErroTreinos(
        error.message || "Não foi possível remover o treino do aluno."
      );
    }
  }

  async function handleExcluirTreino(treino) {
    const confirmar = window.confirm(
      `Deseja realmente excluir o treino "${treino.nome}"?`
    );

    if (!confirmar) return;

    setErroTreinos("");
    setMensagemTreinos("");

    try {
      const dados = await excluirTreino(treino.id);

      setMensagemTreinos(
        dados.message || "Treino excluído com sucesso."
      );

      if (treinoSelecionado?.id === treino.id) {
        setTreinoSelecionado(null);
        setExerciciosDoTreino([]);
      }

      await carregarTreinos();
    } catch (error) {
      setErroTreinos(
        error.message || "Não foi possível excluir o treino."
      );
    }
  }

  async function handleRemoverExercicio(item) {
    if (!treinoSelecionado) return;

    const nome = item.exercicio?.nome || "este exercício";

    if (!window.confirm(`Remover "${nome}" deste treino?`)) {
      return;
    }

    setErroExerciciosTreino("");
    setMensagemTreinos("");

    try {
      const dados = await removerExercicioDoTreino(
        treinoSelecionado.id,
        item.id
      );

      setMensagemTreinos(
        dados.message || "Exercício removido do treino."
      );

      await abrirTreino(treinoSelecionado);
      await carregarTreinos();
    } catch (error) {
      setErroExerciciosTreino(
        error.message || "Não foi possível remover o exercício."
      );
    }
  }

  // Anamnese
  async function carregarAnamneses(alunoId) {
    if (!alunoId) {
      setAnamneses([]);
      return;
    }

    setCarregandoAnamnese(true);
    setErroAnamnese("");

    try {
      const dados = await listarAnamneses(alunoId);

      setAnamneses(dados.anamneses || []);
    } catch (error) {
      setErroAnamnese(
        error.message || "Não foi possível carregar a anamnese."
      );
    } finally {
      setCarregandoAnamnese(false);
    }
  }

  
function iniciarEdicaoAnamnese(anamnese) {
  setAnamneseEditando(anamnese.id);

  setObjetivoAnamnese(anamnese.objetivo || "");
  setHistoricoAtividade(anamnese.historicoAtividadeFisica || "");
  setRestricoesAnamnese(anamnese.restricoes || "");
  setObservacoesAnamnese(anamnese.observacoes || "");

  setMensagemAnamnese("");
  setErroAnamnese("");
}

function cancelarEdicaoAnamnese() {
  setAnamneseEditando(null);

  setObjetivoAnamnese("");
  setHistoricoAtividade("");
  setRestricoesAnamnese("");
  setObservacoesAnamnese("");
}

async function handleCadastrarAnamnese(event) {
  event.preventDefault();

  if (!alunoAnamneseSelecionado) {
    setErroAnamnese("Selecione um aluno.");
    return;
  }

  setErroAnamnese("");
  setMensagemAnamnese("");
  setSalvandoAnamnese(true);

  try {
    const dados = {
      objetivo: objetivoAnamnese.trim(),
      historicoAtividadeFisica: historicoAtividade.trim(),
      restricoes: restricoesAnamnese.trim(),
      observacoes: observacoesAnamnese.trim(),
    };

    let resposta;

    const estavaEditando = Boolean(anamneseEditando);

  
    if (anamneseEditando) {
      resposta = await atualizarAnamnese(
        alunoAnamneseSelecionado,
        anamneseEditando,
        dados
      );
    } else {
      resposta = await cadastrarAnamnese(
        alunoAnamneseSelecionado,
        dados
      );
    }

    cancelarEdicaoAnamnese();

    setMensagemAnamnese(
  resposta.message ||
    (estavaEditando
      ? "Anamnese atualizada com sucesso!"
      : "Anamnese cadastrada com sucesso!")
);

    await carregarAnamneses(alunoAnamneseSelecionado);
  } catch (error) {
    setErroAnamnese(
      error.message || "Não foi possível salvar a anamnese."
    );
  } finally {
    setSalvandoAnamnese(false);
  }
}


async function handleExcluirAnamnese(anamneseId) {
  const confirmar = window.confirm(
    "Deseja realmente excluir esta anamnese?"
  );

  if (!confirmar) return;

  try {
    setErroAnamnese("");
    setMensagemAnamnese("");

    await excluirAnamnese(
      alunoAnamneseSelecionado,
      anamneseId
    );

    setMensagemAnamnese("Anamnese excluída com sucesso!");

    await carregarAnamneses(alunoAnamneseSelecionado);
  } catch (error) {
    setErroAnamnese(
      error.message || "Não foi possível excluir a anamnese."
    );
  }
}

  // Troca de senha (opcional)
  function abrirModalSenha() {
    setErroSenha("");
    setSenhaAtualConta("");
    setNovaSenhaConta("");
    setConfirmarSenhaConta("");
    setModalSenhaAberto(true);
  }

  function fecharModalSenha() {
    setMostrarSenhas(false);
    setModalSenhaAberto(false);
    setErroSenha("");
    setSenhaAtualConta("");
    setNovaSenhaConta("");
    setConfirmarSenhaConta("");
  }

  async function handleTrocarSenha(event) {
    event.preventDefault();
    setErroSenha("");

    if (novaSenhaConta.length < 6) {
      setErroSenha("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (novaSenhaConta !== confirmarSenhaConta) {
      setErroSenha("A confirmação não confere com a nova senha.");
      return;
    }

    setSalvandoSenha(true);

    try {
      const dados = await trocarSenha(senhaAtualConta, novaSenhaConta);

      localStorage.setItem("precisaTrocarSenha", "false");
      setAvisoTrocaSenha(false);
      fecharModalSenha();
      setMensagemSenha(dados.message || "Senha alterada com sucesso.");
    } catch (error) {
      setErroSenha(error.message || "Não foi possível trocar a senha.");
    } finally {
      setSalvandoSenha(false);
    }
  }

  // Área do aluno
  async function carregarMeusTreinos() {
    setCarregandoMeusTreinos(true);
    setErroMeusTreinos("");

    try {
      const dados = await listarMeusTreinos();

      setDadosAlunoLogado(dados.aluno || null);
      setMeusTreinos(dados.treinos || []);
    } catch (error) {
      setErroMeusTreinos(
        error.message || "Não foi possível carregar seus treinos."
      );
    } finally {
      setCarregandoMeusTreinos(false);
    }
  }

  useEffect(() => {
    if (autenticado && tipoUsuario === "ALUNO") {
      carregarMeusTreinos();
    }
  }, [autenticado, tipoUsuario]);

  // Escolha de treino (área do aluno)
  function escolherTreino(id) {
    setTreinoEscolhidoId(id);

    if (id) {
      setPaginaAluno("Treinos");
    }
  }

  // Comentários (aluno)
  async function carregarMeusComentarios() {
    setCarregandoComentarios(true);

    try {
      const dados = await listarMeusComentarios();
      setMeusComentarios(dados.comentarios || []);
    } catch (error) {
      setErroComentario(
        error.message || "Não foi possível carregar seus comentários."
      );
    } finally {
      setCarregandoComentarios(false);
    }
  }

  async function handleEnviarComentario(event) {
    event.preventDefault();
    setErroComentario("");
    setMensagemComentario("");

    if (textoComentario.trim().length < 3) {
      setErroComentario("Escreva uma mensagem com pelo menos 3 caracteres.");
      return;
    }

    setEnviandoComentario(true);

    try {
      const dados = await enviarComentario({
        tipo: tipoComentario,
        mensagem: textoComentario.trim(),
      });

      setTextoComentario("");
      setMensagemComentario(
        dados.message || "Comentário enviado ao seu Personal!"
      );

      await carregarMeusComentarios();
    } catch (error) {
      setErroComentario(
        error.message || "Não foi possível enviar o comentário."
      );
    } finally {
      setEnviandoComentario(false);
    }
  }

  // Comentários (Personal)
  async function carregarComentariosRecebidos() {
    setCarregandoRecebidos(true);
    setErroRecebidos("");

    try {
      const dados = await listarComentarios();
      setComentariosRecebidos(dados.comentarios || []);
    } catch (error) {
      setErroRecebidos(
        error.message || "Não foi possível carregar os comentários."
      );
    } finally {
      setCarregandoRecebidos(false);
    }
  }

  async function handleAlternarLido(comentario) {
    setErroRecebidos("");

    try {
      await marcarComentarioLido(comentario.id, !comentario.lido);

      setComentariosRecebidos((lista) =>
        lista.map((item) =>
          item.id === comentario.id ? { ...item, lido: !comentario.lido } : item
        )
      );
    } catch (error) {
      setErroRecebidos(
        error.message || "Não foi possível atualizar o comentário."
      );
    }
  }

  useEffect(() => {
    if (
      autenticado &&
      tipoUsuario === "ALUNO" &&
      paginaAluno === "Comentários"
    ) {
      carregarMeusComentarios();
    }
  }, [autenticado, tipoUsuario, paginaAluno]);

  useEffect(() => {
    if (
      autenticado &&
      tipoUsuario === "PERSONAL" &&
      (pagina === "Comentários" || pagina === "Início")
    ) {
      carregarComentariosRecebidos();
    }
  }, [autenticado, tipoUsuario, pagina]);

  // Carregamento das páginas
  useEffect(() => {
    if (autenticado && pagina === "Alunos") {
      carregarAlunos();
    }
  }, [autenticado, pagina]);

  useEffect(() => {
    if (autenticado && pagina === "Exercícios") {
      carregarExercicios();
    }
  }, [autenticado, pagina]);

  useEffect(() => {
    if (autenticado && pagina === "Treinos") {
      carregarAlunos();
      carregarExercicios();
      carregarTreinos();
    }
  }, [autenticado, pagina]);

  useEffect(() => {
    if (autenticado && pagina === "Anamnese") {
      carregarAlunos();
    }
  }, [autenticado, pagina]);

  useEffect(() => {
    if (autenticado && pagina === "Avaliação Física") {
      carregarAlunos();
    }
  }, [autenticado, pagina]);

  const alunoEmEdicao = alunos.find((a) => a.id === alunoEditandoId);

  const comentariosNaoLidos = comentariosRecebidos.filter(
    (item) => !item.lido
  ).length;

  const comentariosFiltrados = comentariosRecebidos.filter((item) => {
    if (filtroComentarios === "NAO_LIDOS") return !item.lido;
    if (filtroComentarios === "EVOLUCAO") return item.tipo === "EVOLUCAO";
    if (filtroComentarios === "DUVIDA") return item.tipo === "DUVIDA";
    return true;
  });

  // Tela de login
  if (!autenticado) {
    return (
      <main className="login-page">
        <section className="login-card">
          <div className="brand-icon">
<img src={logoPowerFit} alt="Power Fit" />
</div>

          <h1>Power Fit</h1>

          <p className="subtitle">
            Sua gestão de treinos em um só lugar.
          </p>

          <form onSubmit={handleLogin}>
            <label htmlFor="email">E-mail</label>

            <input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label htmlFor="senha">Senha</label>

            <input
              id="senha"
              type="password"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              required
            />

            {erro && <p className="login-error">{erro}</p>}

            <button type="submit" disabled={carregando}>
              {carregando ? "Entrando..." : "Entrar"}
            </button>
          </form>

          <p className="login-footer">
            Gestão de alunos e prescrição de treinos
          </p>
        </section>
      </main>
    );
  }

  // Área do aluno (somente visualização)
  if (tipoUsuario === "ALUNO") {
    const paginasAluno = [
      { nome: "Início", icone: "⌂" },
      { nome: "Exercícios", icone: "✚" },
      { nome: "Treinos", icone: "▤" },
      { nome: "Comentários", icone: "✉" },
    ];

    const subtitulosAluno = {
      Início: "Seu espaço de treinos e evolução.",
      Exercícios: "Escolha um dos treinos prescritos pelo seu Personal.",
      Treinos: "Treinos prescritos pelo seu Personal.",
      Comentários: "Envie atualizações e dúvidas ao seu Personal.",
    };

    const treinoEscolhido = meusTreinos.find(
      (treino) => String(treino.id) === treinoEscolhidoId
    );
    const treinosExibidos = treinoEscolhido ? [treinoEscolhido] : meusTreinos;

    const primeiroNome = (nomeUsuario || "").split(" ")[0] || "aluno";
    const inicialUsuario = (nomeUsuario || "A").charAt(0).toUpperCase();

    return (
      <div className="dashboard">
        <aside className={`sidebar ${menuAberto ? "aberto" : ""}`}>
          <div className="sidebar-brand">
            <div className="brand-icon">
<img src={logoPowerFit} alt="Power Fit" />
</div>
            <span>Power Fit</span>
          </div>

          <p className="menu-label">MENU PRINCIPAL</p>

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuAberto((aberto) => !aberto)}
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
          >
            <span className="menu-toggle-barra" />
            <span className="menu-toggle-barra" />
            <span className="menu-toggle-barra" />
          </button>

          <nav>
            {paginasAluno.map((item) => (
              <button
                key={item.nome}
                className={`menu-item ${
                  paginaAluno === item.nome ? "active" : ""
                }`}
                onClick={() => {
                setPaginaAluno(item.nome);
                setMenuAberto(false);
              }}
              >
                <span>{item.icone}</span>
                {item.nome}
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <button
              type="button"
              className="sidebar-senha-button"
              onClick={abrirModalSenha}
            >
              Trocar senha
            </button>

            <button className="logout-button" onClick={handleLogout}>
              Sair da conta
            </button>
          </div>
        </aside>

        <main className="dashboard-content">
          <header className="dashboard-header">
            <div>
              <h1>{paginaAluno}</h1>
              <p>
                {subtitulosAluno[paginaAluno]}
              </p>
            </div>

            <div className="user-avatar">{inicialUsuario}</div>
          </header>

          {avisoTrocaSenha && (
            <div className="aluno-area-aviso">
              <p className="aviso-texto">
                <strong>Você está usando a senha padrão.</strong>{" "}
                Recomendamos trocá-la por segurança.
              </p>

              <div className="aluno-area-aviso-acoes">
                <button type="button" onClick={abrirModalSenha}>
                  Trocar senha
                </button>

                <button
                  type="button"
                  className="aviso-depois"
                  onClick={() => setAvisoTrocaSenha(false)}
                >
                  Agora não
                </button>
              </div>
            </div>
          )}

          {mensagemSenha && (
            <p className="aluno-success aluno-area-mensagem">
              {mensagemSenha}
            </p>
          )}

          {/* INÍCIO */}
          {paginaAluno === "Início" && (
            <>
              <section className="welcome-card">
                <div>
                  <h2>Olá, {nomeUsuario || "aluno"}! Bem-vindo ao Power Fit</h2>
                  <p>
                    {dadosAlunoLogado?.objetivo
                      ? `Seu objetivo: ${dadosAlunoLogado.objetivo}. Bons treinos!`
                      : "Confira os treinos que seu Personal preparou para você."}
                  </p>
                </div>
              </section>

              <section className="summary-grid">
                {paginasAluno.slice(1).map((item) => (
                  <button
                    key={item.nome}
                    className="summary-card"
                    onClick={() => {
                setPaginaAluno(item.nome);
                setMenuAberto(false);
              }}
                  >
                    <span className="summary-icon">{item.icone}</span>
                    <h3>{item.nome}</h3>
                    <p>Acessar seção</p>
                  </button>
                ))}
              </section>

              <InicioExtras />
            </>
          )}

          {/* TREINOS */}
          {paginaAluno === "Treinos" && (
            <>
              <section className="aluno-list-card">
                <div className="aluno-list-header">
                  <div>
                    <h2>Meus treinos</h2>
                    <p>
                      {meusTreinos.length} treino(s) prescrito(s) pelo seu
                      Personal.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="refresh-button"
                    onClick={carregarMeusTreinos}
                    disabled={carregandoMeusTreinos}
                  >
                    {carregandoMeusTreinos ? "Carregando..." : "Atualizar"}
                  </button>
                </div>

                {meusTreinos.length > 1 && (
                  <div className="treino-filtro">
                    <label htmlFor="filtroTreino">Treino</label>

                    <select
                      id="filtroTreino"
                      value={treinoEscolhido ? treinoEscolhidoId : ""}
                      onChange={(event) =>
                        setTreinoEscolhidoId(event.target.value)
                      }
                    >
                      <option value="">Todos os treinos</option>

                      {meusTreinos.map((treino) => (
                        <option key={treino.id} value={treino.id}>
                          {treino.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {carregandoMeusTreinos && meusTreinos.length === 0 ? (
                  <p>Carregando seus treinos...</p>
                ) : erroMeusTreinos ? (
                  <p className="aluno-error">{erroMeusTreinos}</p>
                ) : meusTreinos.length === 0 ? (
                  <p>
                    Seu Personal ainda não cadastrou um treino para você.
                  </p>
                ) : (
                  <div className="meu-treino-grid">
                    {treinosExibidos.map((treino) => (
                      <article className="meu-treino-card" key={treino.id}>
                        <div className="meu-treino-topo">
                          <h3>{treino.nome}</h3>
                          <span className="meu-treino-contador">
                            {treino.exercicios?.length || 0} exercício(s)
                          </span>
                        </div>

                        {treino.descricao && (
                          <p className="meu-treino-descricao">
                            {treino.descricao}
                          </p>
                        )}

                        {!treino.exercicios ||
                        treino.exercicios.length === 0 ? (
                          <p className="meu-treino-descricao">
                            Este treino ainda não possui exercícios.
                          </p>
                        ) : (
                          <div className="treino-quadros">
                            {treino.exercicios.map((item, indice) => (
                              <article
                                className="treino-quadro"
                                key={item.id}
                              >
                                <div className="treino-quadro-topo">
                                  <span className="treino-quadro-numero">
                                    {indice + 1}
                                  </span>

                                  {item.exercicio?.grupoMuscular && (
                                    <span className="treino-quadro-grupo">
                                      {item.exercicio.grupoMuscular}
                                    </span>
                                  )}
                                </div>

                                <h4 className="treino-quadro-nome">
                                  {item.exercicio?.nome || "Exercício"}
                                </h4>

                                <div className="treino-quadro-stats">
                                  <div className="treino-quadro-stat">
                                    <small>Séries × Reps</small>
                                    <strong>
                                      {item.series} × {item.repeticoes}
                                    </strong>
                                  </div>

                                  {item.carga != null && (
                                    <div className="treino-quadro-stat">
                                      <small>Carga</small>
                                      <strong>{item.carga} kg</strong>
                                    </div>
                                  )}

                                  {item.intervalo != null && (
                                    <div className="treino-quadro-stat">
                                      <small>Descanso</small>
                                      <strong>{item.intervalo} s</strong>
                                    </div>
                                  )}
                                </div>

                                {item.observacoes && (
                                  <p className="treino-quadro-obs">
                                    {item.observacoes}
                                  </p>
                                )}
                              </article>
                            ))}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* EXERCÍCIOS: escolha do treino */}
          {paginaAluno === "Exercícios" && (
            <section className="aluno-list-card">
              <div className="aluno-list-header">
                <div>
                  <h2>Escolha seu treino</h2>
                  <p>
                    Selecione um dos treinos prescritos pelo seu Personal.
                  </p>
                </div>

                <button
                  type="button"
                  className="refresh-button"
                  onClick={carregarMeusTreinos}
                  disabled={carregandoMeusTreinos}
                >
                  {carregandoMeusTreinos ? "Carregando..." : "Atualizar"}
                </button>
              </div>

              {carregandoMeusTreinos && meusTreinos.length === 0 ? (
                <p>Carregando seus treinos...</p>
              ) : erroMeusTreinos ? (
                <p className="aluno-error">{erroMeusTreinos}</p>
              ) : meusTreinos.length === 0 ? (
                <p>Seu Personal ainda não prescreveu um treino para você.</p>
              ) : (
                <div className="escolha-treino">
                  <label htmlFor="escolhaTreino">Treino prescrito</label>

                  <select
                    id="escolhaTreino"
                    value={treinoEscolhidoId}
                    onChange={(event) => escolherTreino(event.target.value)}
                  >
                    <option value="">Selecione um treino</option>

                    {meusTreinos.map((treino) => (
                      <option key={treino.id} value={treino.id}>
                        {treino.nome}
                      </option>
                    ))}
                  </select>

                  <p className="escolha-treino-dica">
                    Ao escolher, você vai para a aba Treinos, com os
                    exercícios, as repetições e o tempo de descanso.
                  </p>
                </div>
              )}
            </section>
          )}

          {/* COMENTÁRIOS */}
          {paginaAluno === "Comentários" && (
            <div className="comentarios-page">
              <section className="aluno-list-card">
                <h2>Novo comentário</h2>
                <p className="comentario-sub">
                  Conte como está sua evolução ou tire uma dúvida sobre os
                  exercícios. Seu Personal receberá a mensagem.
                </p>

                <form
                  className="comentario-form"
                  onSubmit={handleEnviarComentario}
                >
                  <div className="comentario-tipos">
                    <button
                      type="button"
                      className={`comentario-tipo ${
                        tipoComentario === "EVOLUCAO" ? "ativo" : ""
                      }`}
                      onClick={() => setTipoComentario("EVOLUCAO")}
                    >
                      📈 Atualização de evolução
                    </button>

                    <button
                      type="button"
                      className={`comentario-tipo ${
                        tipoComentario === "DUVIDA" ? "ativo" : ""
                      }`}
                      onClick={() => setTipoComentario("DUVIDA")}
                    >
                      ❓ Dúvida sobre exercícios
                    </button>
                  </div>

                  <label htmlFor="textoComentario">Mensagem</label>
                  <textarea
                    id="textoComentario"
                    rows={5}
                    maxLength={1000}
                    value={textoComentario}
                    onChange={(event) => setTextoComentario(event.target.value)}
                    placeholder={
                      tipoComentario === "EVOLUCAO"
                        ? "Ex.: Perdi 2 kg neste mês e percebi mais força no supino."
                        : "Ex.: Como faço a postura correta na barra fixa?"
                    }
                    required
                  />

                  <div className="comentario-rodape">
                    <span>{textoComentario.length}/1000</span>

                    <button
                      type="submit"
                      className="comentario-enviar"
                      disabled={enviandoComentario}
                    >
                      {enviandoComentario ? "Enviando..." : "Enviar ao Personal"}
                    </button>
                  </div>

                  {erroComentario && (
                    <p className="comentario-erro" role="alert">
                      {erroComentario}
                    </p>
                  )}

                  {mensagemComentario && (
                    <p className="comentario-sucesso">{mensagemComentario}</p>
                  )}
                </form>
              </section>

              <section className="aluno-list-card">
                <div className="aluno-list-header">
                  <div>
                    <h2>Meus comentários</h2>
                    <p>{meusComentarios.length} comentário(s) enviado(s).</p>
                  </div>

                  <button
                    type="button"
                    className="refresh-button"
                    onClick={carregarMeusComentarios}
                    disabled={carregandoComentarios}
                  >
                    {carregandoComentarios ? "Carregando..." : "Atualizar"}
                  </button>
                </div>

                {carregandoComentarios && meusComentarios.length === 0 ? (
                  <p>Carregando comentários...</p>
                ) : meusComentarios.length === 0 ? (
                  <p>Você ainda não enviou nenhum comentário.</p>
                ) : (
                  <ul className="comentarios-lista">
                    {meusComentarios.map((comentario) => (
                      <li className="comentario-item" key={comentario.id}>
                        <div className="comentario-item-topo">
                          <span
                            className={`comentario-badge ${
                              comentario.tipo === "DUVIDA"
                                ? "duvida"
                                : "evolucao"
                            }`}
                          >
                            {comentario.tipo === "DUVIDA"
                              ? "Dúvida"
                              : "Evolução"}
                          </span>

                          <span className="comentario-data">
                            {formatarDataHora(comentario.createdAt)}
                          </span>

                          <span
                            className={`comentario-status ${
                              comentario.lido ? "lido" : ""
                            }`}
                          >
                            {comentario.lido
                              ? "Visto pelo Personal"
                              : "Enviado"}
                          </span>
                        </div>

                        <p className="comentario-texto">
                          {comentario.mensagem}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}
        </main>

        {modalSenhaAberto && (
          <div className="senha-modal-fundo" onClick={fecharModalSenha}>
            <section
              className="senha-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="senhaModalTitulo"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="senha-modal-fechar"
                onClick={fecharModalSenha}
                disabled={salvandoSenha}
                aria-label="Fechar"
              >
                ✕
              </button>

              <div className="senha-modal-icone">🔒</div>

              <h2 id="senhaModalTitulo" className="senha-modal-titulo">
                Trocar senha
              </h2>
              <p className="senha-modal-subtitulo">
                Escolha uma nova senha com pelo menos 6 caracteres.
              </p>

              <form className="senha-modal-form" onSubmit={handleTrocarSenha}>
                <div className="senha-campo">
                  <label htmlFor="senhaAtualConta">Senha atual</label>
                  <input
                    id="senhaAtualConta"
                    type={mostrarSenhas ? "text" : "password"}
                    value={senhaAtualConta}
                    onChange={(event) =>
                      setSenhaAtualConta(event.target.value)
                    }
                    placeholder="Digite sua senha atual"
                    autoComplete="current-password"
                    required
                  />
                </div>

                <div className="senha-campo">
                  <label htmlFor="novaSenhaConta">Nova senha</label>
                  <input
                    id="novaSenhaConta"
                    type={mostrarSenhas ? "text" : "password"}
                    value={novaSenhaConta}
                    onChange={(event) =>
                      setNovaSenhaConta(event.target.value)
                    }
                    placeholder="Mínimo de 6 caracteres"
                    autoComplete="new-password"
                    required
                  />
                </div>

                <div className="senha-campo">
                  <label htmlFor="confirmarSenhaConta">
                    Confirmar nova senha
                  </label>
                  <input
                    id="confirmarSenhaConta"
                    type={mostrarSenhas ? "text" : "password"}
                    value={confirmarSenhaConta}
                    onChange={(event) =>
                      setConfirmarSenhaConta(event.target.value)
                    }
                    placeholder="Repita a nova senha"
                    autoComplete="new-password"
                    required
                  />
                </div>

                <label className="senha-mostrar">
                  <input
                    type="checkbox"
                    checked={mostrarSenhas}
                    onChange={(event) =>
                      setMostrarSenhas(event.target.checked)
                    }
                  />
                  Mostrar senhas
                </label>

                {erroSenha && (
                  <p className="senha-erro" role="alert">
                    {erroSenha}
                  </p>
                )}

                <div className="senha-modal-acoes">
                  <button
                    type="button"
                    className="senha-btn-cancelar"
                    onClick={fecharModalSenha}
                    disabled={salvandoSenha}
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="senha-btn-salvar"
                    disabled={salvandoSenha}
                  >
                    {salvandoSenha ? "Salvando..." : "Salvar nova senha"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    );
  }

  // Sistema principal
  return (
    <div className="dashboard">
      <aside className={`sidebar ${menuAberto ? "aberto" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
<img src={logoPowerFit} alt="Power Fit" />
</div>
          <span>Power Fit</span>
        </div>

        <p className="menu-label">MENU PRINCIPAL</p>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuAberto((aberto) => !aberto)}
          aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuAberto}
        >
          <span className="menu-toggle-barra" />
          <span className="menu-toggle-barra" />
          <span className="menu-toggle-barra" />
        </button>

        <nav>
          {paginas.map((item) => (
            <button
              key={item.nome}
              className={`menu-item ${
                pagina === item.nome ? "active" : ""
              }`}
              onClick={() => {
                setPagina(item.nome);
                setMenuAberto(false);
              }}
            >
              <span>{item.icone}</span>
              {item.nome}
              {item.nome === "Comentários" && comentariosNaoLidos > 0 && (
                <span className="menu-badge">{comentariosNaoLidos}</span>
              )}
            </button>
          ))}
        </nav>

        <button className="logout-button" onClick={handleLogout}>
          Sair da conta
        </button>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <h1>{pagina}</h1>
            <p>Gestão de alunos e prescrição de treinos.</p>
          </div>

          <div className="user-avatar">P</div>
        </header>

        {/* INÍCIO */}
        {pagina === "Início" && (
          <>
            <section className="welcome-card">
              <div>
                <h2>Bem-vindo ao Power Fit!</h2>
                <p>
                  Gerencie seus alunos e organize os treinos em um só lugar.
                </p>
              </div>
            </section>

            <section className="summary-grid">
              {paginas.slice(1).map((item) => (
                <button
                  key={item.nome}
                  className="summary-card"
                  onClick={() => {
                setPagina(item.nome);
                setMenuAberto(false);
              }}
                >
                  <span className="summary-icon">{item.icone}</span>
                  <h3>{item.nome}</h3>
                  <p>Acessar seção</p>
                </button>
              ))}
            </section>

            <InicioExtras />
          </>
        )}

        {/* ALUNOS */}
        {pagina === "Alunos" && (
          <div className="alunos-page">
            <section className="aluno-form-card">
              <h2>
                {alunoEditandoId ? "Editar aluno" : "Cadastrar aluno"}
              </h2>
              <p>
                {alunoEditandoId
                  ? "Altere os dados e salve as alterações."
                  : "Preencha os dados básicos do aluno."}
              </p>

              <form onSubmit={handleCadastrarAluno}>
                <label htmlFor="nomeAluno">Nome completo *</label>

                <input
                  id="nomeAluno"
                  value={nomeAluno}
                  onChange={(event) => setNomeAluno(event.target.value)}
                  placeholder="Nome do aluno"
                  required
                />

                <label htmlFor="emailAluno">
                  E-mail de acesso {!alunoEditandoId && "*"}
                </label>

                <input
                  id="emailAluno"
                  type="email"
                  value={emailAluno}
                  onChange={(event) => setEmailAluno(event.target.value)}
                  placeholder="aluno@email.com"
                  required={!alunoEditandoId}
                />

                <p className="aluno-hint">
                  {!alunoEditandoId
                    ? "Será o login do aluno. Senha inicial: 123 (ele poderá trocar depois)."
                    : alunoEmEdicao?.usuarioId
                    ? "Alterar o e-mail muda o login de acesso do aluno."
                    : "Este aluno ainda não tem acesso. Informe um e-mail para criar o login (senha inicial: 123)."}
                </p>

                <label htmlFor="dataNascimento">
                  Data de nascimento
                </label>

                <input
                  id="dataNascimento"
                  type="date"
                  value={dataNascimento}
                  onChange={(event) =>
                    setDataNascimento(event.target.value)
                  }
                />

                <label htmlFor="telefoneAluno">Telefone</label>

                <input
                  id="telefoneAluno"
                  value={telefoneAluno}
                  onChange={(event) =>
                    setTelefoneAluno(event.target.value)
                  }
                  placeholder="Ex.: 11999999999"
                />

                <label htmlFor="objetivoAluno">Objetivo</label>

                <input
                  id="objetivoAluno"
                  value={objetivoAluno}
                  onChange={(event) =>
                    setObjetivoAluno(event.target.value)
                  }
                  placeholder="Ex.: Hipertrofia"
                />

                <button type="submit" disabled={salvandoAluno}>
                  {salvandoAluno
                    ? "Salvando..."
                    : alunoEditandoId
                    ? "Salvar alterações"
                    : "Cadastrar aluno"}
                </button>

                {alunoEditandoId && (
                  <button
                    type="button"
                    className="refresh-button"
                    onClick={cancelarEdicaoAluno}
                    disabled={salvandoAluno}
                  >
                    Cancelar edição
                  </button>
                )}
              </form>

              {mensagemAlunos && (
                <p className="aluno-success">{mensagemAlunos}</p>
              )}

              {erroAlunos && (
                <p className="aluno-error">{erroAlunos}</p>
              )}
            </section>

            <section className="aluno-list-card">
              <div className="aluno-list-header">
                <div>
                  <h2>Alunos cadastrados</h2>
                  <p>Alunos vinculados à sua conta de Personal.</p>
                </div>

                <button
                  type="button"
                  className="refresh-button"
                  onClick={carregarAlunos}
                  disabled={carregandoAlunos}
                >
                  {carregandoAlunos ? "Carregando..." : "Atualizar"}
                </button>
              </div>

              {carregandoAlunos ? (
                <p>Carregando alunos...</p>
              ) : erroAlunos && alunos.length === 0 ? (
                <p className="aluno-error">{erroAlunos}</p>
              ) : alunos.length === 0 ? (
                <p>Nenhum aluno cadastrado ainda.</p>
              ) : (
                <div className="aluno-list">
                  {alunos.map((aluno) => (
                    <article className="aluno-item" key={aluno.id}>
                      <div className="aluno-avatar">
                        {aluno.nome?.charAt(0).toUpperCase() || "A"}
                      </div>

                      <div className="aluno-info">
                        <h3>{aluno.nome}</h3>
                        <p>
                          {aluno.objetivo || "Objetivo não informado"}
                        </p>

                        {aluno.telefone && <p>{aluno.telefone}</p>}

                        <p>
                          {aluno.usuario?.email
                            ? `Login: ${aluno.usuario.email}`
                            : "Sem acesso (e-mail não cadastrado)"}
                        </p>

                        <div className="treino-actions">
                          <button
                            type="button"
                            onClick={() => iniciarEdicaoAluno(aluno)}
                          >
                            Editar dados
                          </button>

                          <button
                            type="button"
                            className="treino-delete-button"
                            onClick={() => handleExcluirAluno(aluno)}
                          >
                            Excluir matrícula
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* EXERCÍCIOS */}
        {pagina === "Exercícios" && (
          <div className="alunos-page">
            <section className="aluno-form-card">
              <h2>
                {exercicioEditandoId
                  ? "Editar exercício"
                  : "Cadastrar exercício"}
              </h2>
              <p>
                {exercicioEditandoId
                  ? "Altere os dados e salve as alterações."
                  : "Adicione exercícios ao catálogo do sistema."}
              </p>

              <form onSubmit={handleCadastrarExercicio}>
                <label htmlFor="nomeExercicio">
                  Nome do exercício *
                </label>

                <input
                  id="nomeExercicio"
                  value={nomeExercicio}
                  onChange={(event) =>
                    setNomeExercicio(event.target.value)
                  }
                  placeholder="Ex.: Supino reto com barra"
                  required
                />

                <label htmlFor="grupoMuscular">Grupo muscular</label>

                <input
                  id="grupoMuscular"
                  value={grupoMuscular}
                  onChange={(event) =>
                    setGrupoMuscular(event.target.value)
                  }
                  placeholder="Ex.: Peitoral"
                />

                <label htmlFor="categoriaExercicio">Categoria</label>

                <input
                  id="categoriaExercicio"
                  value={categoriaExercicio}
                  onChange={(event) =>
                    setCategoriaExercicio(event.target.value)
                  }
                  placeholder="Ex.: Musculação"
                />

                <label htmlFor="descricaoExercicio">Descrição</label>

                <textarea
                  id="descricaoExercicio"
                  value={descricaoExercicio}
                  onChange={(event) =>
                    setDescricaoExercicio(event.target.value)
                  }
                  placeholder="Descreva brevemente o exercício"
                  rows={3}
                />

                <button
                  type="submit"
                  disabled={salvandoExercicio}
                >
                  {salvandoExercicio
                    ? "Salvando..."
                    : exercicioEditandoId
                    ? "Salvar alterações"
                    : "Cadastrar exercício"}
                </button>

                {exercicioEditandoId && (
                  <button
                    type="button"
                    className="refresh-button"
                    onClick={cancelarEdicaoExercicio}
                    disabled={salvandoExercicio}
                  >
                    Cancelar edição
                  </button>
                )}
              </form>

              {mensagemExercicios && (
                <p className="aluno-success">{mensagemExercicios}</p>
              )}

              {erroExercicios && (
                <p className="aluno-error">{erroExercicios}</p>
              )}
            </section>

            <section className="aluno-list-card">
              <div className="aluno-list-header">
                <div>
                  <h2>Catálogo de exercícios</h2>
                  <p>Exercícios disponíveis para montar os treinos.</p>
                </div>

                <button
                  type="button"
                  className="refresh-button"
                  onClick={carregarExercicios}
                  disabled={carregandoExercicios}
                >
                  {carregandoExercicios
                    ? "Carregando..."
                    : "Atualizar"}
                </button>
              </div>

              {carregandoExercicios ? (
                <p>Carregando exercícios...</p>
              ) : erroExercicios && exercicios.length === 0 ? (
                <p className="aluno-error">{erroExercicios}</p>
              ) : exercicios.length === 0 ? (
                <p>Nenhum exercício cadastrado ainda.</p>
              ) : (
                <div className="aluno-list">
                  {exercicios.map((exercicio) => (
                    <article className="aluno-item" key={exercicio.id}>
                      <div className="aluno-avatar">✚</div>

                      <div className="aluno-info">
                        <h3>{exercicio.nome}</h3>

                        <p>
                          {exercicio.grupoMuscular ||
                            "Grupo muscular não informado"}
                        </p>

                        <p>
                          {exercicio.categoria ||
                            "Categoria não informada"}
                        </p>

                        {exercicio.descricao && (
                          <p>{exercicio.descricao}</p>
                        )}

                        <div className="treino-actions">
                          <button
                            type="button"
                            onClick={() => iniciarEdicaoExercicio(exercicio)}
                          >
                            Editar exercício
                          </button>

                          <button
                            type="button"
                            className="treino-delete-button"
                            onClick={() => handleExcluirExercicio(exercicio)}
                          >
                            Excluir exercício
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TREINOS */}
        {pagina === "Treinos" && (
          <div className="alunos-page">
            <section className="aluno-form-card">

                            <h2>Cadastrar treino</h2>
              <p>Defina dados do treinamento</p>

              <form onSubmit={handleCadastrarTreino}>
                <label htmlFor="nomeTreino">Nome do treino *</label>

                <input
                  id="nomeTreino"
                  value={nomeTreino}
                  onChange={(event) => setNomeTreino(event.target.value)}
                  placeholder="Ex.: Treino A - Peitoral e tríceps"
                  required
                />

                <label htmlFor="descricaoTreino">Descrição</label>

                <textarea
                  id="descricaoTreino"
                  rows={3}
                  value={descricaoTreino}
                  onChange={(event) =>
                    setDescricaoTreino(event.target.value)
                  }
                  placeholder="Objetivo ou observações do treino"
                />

                                <button type="submit" disabled={salvandoTreino}>

                  {salvandoTreino ? "Salvando..." : "Cadastrar treino"}
                </button>
              </form>

              {mensagemTreinos && (
                <p className="aluno-success">{mensagemTreinos}</p>
              )}

              {erroTreinos && (
                <p className="aluno-error">{erroTreinos}</p>
              )}

            </section>

            <section className="aluno-list-card">
              <div className="aluno-list-header">
                <div>
                  <h2>Treinos cadastrados</h2>
                  <p>
                    Selecione um treino para gerenciar seus exercícios.
                  </p>
                </div>

                <button
                  type="button"
                  className="refresh-button"
                  onClick={carregarTreinos}
                  disabled={carregandoTreinos}
                >
                  {carregandoTreinos ? "Carregando..." : "Atualizar"}
                </button>
              </div>

              {carregandoTreinos ? (
                <p>Carregando treinos...</p>
              ) : erroTreinos && treinos.length === 0 ? (
                <p className="aluno-error">{erroTreinos}</p>
              ) : treinos.length === 0 ? (
                <p>Nenhum treino cadastrado ainda.</p>
              ) : (
                <div className="aluno-list">
                  {treinos.map((treino) => (
                    <article className="aluno-item" key={treino.id}>
                      <div className="aluno-avatar">▤</div>

                      <div className="aluno-info">
                        <h3>{treino.nome}</h3>

                        <p>
                          {treino._count?.alunos || 0} aluno(s) atribuído(s)
                        </p>

                        {treino.descricao && (
                          <p>{treino.descricao}</p>
                        )}

                        <p>
                          {treino.exercicios?.length || 0} exercício(s)
                        </p>

                        <div className="treino-actions">
                          <button
                            type="button"
                            onClick={() => abrirTreino(treino)}
                          >
                            Gerenciar exercícios
                          </button>

                          <button
                            type="button"
                            onClick={() => abrirAtribuicao(treino)}
                          >
                            {treinoAtribuindoId === treino.id
                              ? "Fechar atribuição"
                              : "Atribuir a aluno"}
                          </button>

                          <button
                            type="button"
                            className="treino-delete-button"
                            onClick={() => handleExcluirTreino(treino)}
                          >
                            Excluir treino
                          </button>
                        </div>

                        {treinoAtribuindoId === treino.id && (
                          <div className="atribuicao-painel">
                            <p className="atribuicao-titulo">
                              Atribuir a aluno
                            </p>

                            {alunos.length === 0 ? (
                              <p className="atribuicao-vazio">
                                Cadastre um aluno para poder atribuir
                                treinos.
                              </p>
                            ) : (
                              <div className="atribuicao-form">
                                <select
                                  className="atribuicao-select"
                                  value={alunoParaAtribuir}
                                  onChange={(event) =>
                                    setAlunoParaAtribuir(
                                      event.target.value
                                    )
                                  }
                                >
                                  <option value="">
                                    Selecione um aluno
                                  </option>

                                  {alunos
                                    .filter(
                                      (aluno) =>
                                        !alunosDoTreino.some(
                                          (item) =>
                                            item.alunoId === aluno.id
                                        )
                                    )
                                    .map((aluno) => (
                                      <option
                                        key={aluno.id}
                                        value={aluno.id}
                                      >
                                        {aluno.nome}
                                      </option>
                                    ))}
                                </select>

                                <button
                                  type="button"
                                  className="atribuicao-btn"
                                  onClick={() =>
                                    handleAtribuirTreino(treino)
                                  }
                                  disabled={salvandoAtribuicao}
                                >
                                  {salvandoAtribuicao
                                    ? "Atribuindo..."
                                    : "Atribuir"}
                                </button>
                              </div>
                            )}

                            <p className="atribuicao-subtitulo">
                              Alunos com este treino (
                              {alunosDoTreino.length})
                            </p>

                            {alunosDoTreino.length === 0 ? (
                              <p className="atribuicao-vazio">
                                Nenhum aluno com este treino ainda.
                              </p>
                            ) : (
                              <ul className="atribuicao-lista">
                                {alunosDoTreino.map((item) => (
                                  <li
                                    className="atribuicao-item"
                                    key={item.id}
                                  >
                                    <div className="atribuicao-avatar">
                                      ♙
                                    </div>

                                    <span className="atribuicao-nome">
                                      {item.aluno.nome}
                                    </span>

                                    <button
                                      type="button"
                                      className="atribuicao-remover"
                                      onClick={() =>
                                        handleRemoverAtribuicao(
                                          treino,
                                          item.aluno
                                        )
                                      }
                                    >
                                      Remover
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {treinoSelecionado && (
              <section className="aluno-list-card treino-detail-card">
                <div className="aluno-list-header">
                  <div>
                    <h2>{treinoSelecionado.nome}</h2>
                    <p>Gerencie os exercícios deste treino.</p>
                  </div>

                  <button
                    type="button"
                    className="refresh-button"
                    onClick={() => abrirTreino(treinoSelecionado)}
                    disabled={carregandoExerciciosTreino}
                  >
                    Atualizar
                  </button>
                </div>

                <form
                  onSubmit={handleAdicionarExercicioTreino}
                >
                  <select
  className="treino-exercicio-select"
  value={exercicioSelecionado}
  onChange={(event) =>
    setExercicioSelecionado(event.target.value)
  }
  required
>
  <option value="">Selecione um exercício</option>

  {exercicios.map((exercicio) => (
    <option key={exercicio.id} value={exercicio.id}>
      {exercicio.nome}
    </option>
  ))}
</select>

<div className="treino-fields-grid">
  <div className="treino-field">
    <label htmlFor="series">Séries *</label>
    <input
      id="series"
      type="number"
      min="1"
      step="1"
      value={series}
      onChange={(event) => setSeries(event.target.value)}
      required
    />
  </div>

  <div className="treino-field">
    <label htmlFor="repeticoes">Repetições *</label>
    <input
      id="repeticoes"
      type="number"
      min="1"
      step="1"
      value={repeticoes}
      onChange={(event) => setRepeticoes(event.target.value)}
      required
    />
  </div>

  <div className="treino-field">
    <label htmlFor="carga">Carga (kg)</label>
    <input
      id="carga"
      type="number"
      min="0"
      step="0.5"
      value={carga}
      onChange={(event) => setCarga(event.target.value)}
      placeholder="Ex.: 20"
    />
  </div>

  <div className="treino-field">
    <label htmlFor="intervalo">Intervalo (segundos)</label>
    <input
      id="intervalo"
      type="number"
      min="0"
      step="1"
      value={intervalo}
      onChange={(event) => setIntervalo(event.target.value)}
    />
  </div>

  <div className="treino-field">
    <label htmlFor="ordem">Ordem</label>
    <input
      id="ordem"
      type="number"
      min="0"
      step="1"
      value={ordem}
      onChange={(event) => setOrdem(event.target.value)}
    />
  </div>
</div>

<div className="treino-observacoes">
  <label htmlFor="observacoesExercicio">
    Observações
  </label>

  <textarea
    id="observacoesExercicio"
    rows={2}
    value={observacoesExercicio}
    onChange={(event) =>
      setObservacoesExercicio(event.target.value)
    }
    placeholder="Ex.: manter a execução controlada"
  />
</div>

<button
  type="submit"
  className="treino-add-button"
  disabled={
    salvandoExercicioTreino || exercicios.length === 0
  }
>
  {salvandoExercicioTreino
    ? "Adicionando..."
    : "Adicionar exercício ao treino"}
</button>
                </form>

                {mensagemTreinos && (
                  <p className="aluno-success">{mensagemTreinos}</p>
                )}

                {erroExerciciosTreino && (
                  <p className="aluno-error">
                    {erroExerciciosTreino}
                  </p>
                )}

                {exercicios.length === 0 && (
                  <p className="aluno-error">
                    Cadastre exercícios no catálogo antes de adicioná-los
                    ao treino.
                  </p>
                )}

                <h3 className="treino-exercise-heading">
                  Exercícios deste treino
                </h3>

                {carregandoExerciciosTreino ? (
                  <p>Carregando exercícios do treino...</p>
                ) : exerciciosDoTreino.length === 0 ? (
                  <p>Nenhum exercício vinculado a este treino.</p>
                ) : (
                  <div className="aluno-list">
                    {exerciciosDoTreino.map((item) => (
                      <article className="aluno-item" key={item.id}>
                        <div className="aluno-avatar">✚</div>

                        <div className="aluno-info">
                          <h3>
                            {item.exercicio?.nome ||
                              `Exercício ${item.exercicioId}`}
                          </h3>

                          <p>
                            {item.series} série(s) × {item.repeticoes} repetição(ões)
                          </p>

                          <p>
                            Carga:{" "}
                            {item.carga == null
                              ? "Não informada"
                              : `${item.carga} kg`}
                            {" · "}
                            Intervalo:{" "}
                            {item.intervalo == null
                              ? "Não informado"
                              : `${item.intervalo} s`}
                          </p>

                          {item.ordem != null && (
                            <p>Ordem: {item.ordem}</p>
                          )}

                          {item.observacoes && (
                            <p>{item.observacoes}</p>
                          )}

                          <div className="treino-actions">
                            <button
                              type="button"
                              className="treino-delete-button"
                              onClick={() => handleRemoverExercicio(item)}
                            >
                              Remover do treino
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {/* ANAMNESE */}
        {pagina === "Anamnese" && (
          <div className="alunos-page">
            <section className="aluno-form-card">
              <h2>Ficha de anamnese</h2>
              <p>Registre informações importantes sobre o aluno.</p>

              <label htmlFor="alunoAnamnese">
                Selecionar aluno
              </label>

              <select
                id="alunoAnamnese"
                value={alunoAnamneseSelecionado}
                onChange={(event) => {
                  const id = event.target.value;

                  setAlunoAnamneseSelecionado(id);
                  setMensagemAnamnese("");
                  setErroAnamnese("");

                  carregarAnamneses(id);
                }}
                required
              >
                <option value="">Selecione um aluno</option>

                {alunos.map((aluno) => (
                  <option key={aluno.id} value={aluno.id}>
                    {aluno.nome}
                  </option>
                ))}
              </select>

              <form onSubmit={handleCadastrarAnamnese}>
  <label htmlFor="objetivoAnamnese">
    Objetivo
  </label>

  <input
    id="objetivoAnamnese"
    value={objetivoAnamnese}
    onChange={(event) =>
      setObjetivoAnamnese(event.target.value)
    }
    placeholder="Ex.: Hipertrofia e ganho de força"
  />

  <label htmlFor="historicoAtividade">
    Histórico de atividade física
  </label>

  <textarea
    id="historicoAtividade"
    rows={3}
    value={historicoAtividade}
    onChange={(event) =>
      setHistoricoAtividade(event.target.value)
    }
    placeholder="Ex.: Pratica musculação há 2 anos"
  />

  <label htmlFor="restricoesAnamnese">
    Restrições
  </label>

  <textarea
    id="restricoesAnamnese"
    rows={3}
    value={restricoesAnamnese}
    onChange={(event) =>
      setRestricoesAnamnese(event.target.value)
    }
    placeholder="Ex.: Nenhuma restrição relatada"
  />

  <label htmlFor="observacoesAnamnese">
    Observações
  </label>

  <textarea
    id="observacoesAnamnese"
    rows={3}
    value={observacoesAnamnese}
    onChange={(event) =>
      setObservacoesAnamnese(event.target.value)
    }
    placeholder="Outras informações importantes"
  />

  <div className="acoes-item">
    <button
      type="submit"
      disabled={
        salvandoAnamnese || !alunoAnamneseSelecionado
      }
    >
      {salvandoAnamnese
        ? "Salvando..."
        : anamneseEditando
          ? "Salvar alterações"
          : "Salvar anamnese"}
    </button>

    {anamneseEditando && (
      <button
        type="button"
        onClick={cancelarEdicaoAnamnese}
      >
        Cancelar edição
      </button>
    )}
  </div>
</form>

{mensagemAnamnese && (
  <p className="aluno-success">
    {mensagemAnamnese}
  </p>
)}

{erroAnamnese && (
  <p className="aluno-error">{erroAnamnese}</p>
)}

{alunos.length === 0 && !carregandoAlunos && (
  <p className="aluno-error">
    Cadastre um aluno antes de preencher uma anamnese.
  </p>
)}
</section>

<section className="aluno-list-card">
  <div className="aluno-list-header">
    <div>
      <h2>Anamneses cadastradas</h2>
      <p>
        Informações registradas para o aluno selecionado.
      </p>
    </div>

    <button
      type="button"
      className="refresh-button"
      onClick={() =>
        carregarAnamneses(alunoAnamneseSelecionado)
      }
      disabled={
        carregandoAnamnese ||
        !alunoAnamneseSelecionado
      }
    >
      {carregandoAnamnese
        ? "Carregando..."
        : "Atualizar"}
    </button>
  </div>

              {!alunoAnamneseSelecionado ? (
                <p>
                  Selecione um aluno para consultar suas anamneses.
                </p>
              ) : carregandoAnamnese ? (
                <p>Carregando anamneses...</p>
              ) : erroAnamnese && anamneses.length === 0 ? (
                <p className="aluno-error">{erroAnamnese}</p>
              ) : anamneses.length === 0 ? (
                <p>
                  Nenhuma anamnese cadastrada para este aluno.
                </p>
              ) : (
                <div className="aluno-list">
                  {anamneses.map((anamnese) => (
                    <article
    className="aluno-item"
    key={anamnese.id}
  >
    <div className="aluno-avatar">▧</div>

    <div className="aluno-info">
      <h3>
        {alunos.find(
          (aluno) =>
            String(aluno.id) === alunoAnamneseSelecionado
        )?.nome || "Aluno"}
      </h3>

      <p>
        <strong>Objetivo:</strong>{" "}
        {anamnese.objetivo || "Não informado"}
      </p>

      <p>
        <strong>Histórico:</strong>{" "}
        {anamnese.historicoAtividadeFisica || "Não informado"}
      </p>

      <p>
        <strong>Restrições:</strong>{" "}
        {anamnese.restricoes || "Não informado"}
      </p>

      <p>
        <strong>Observações:</strong>{" "}
        {anamnese.observacoes || "Não informado"}
      </p>

      <div className="treino-actions">
        <button
          type="button"
          onClick={() => iniciarEdicaoAnamnese(anamnese)}
        >
          Editar anamnese
        </button>

        <button
          type="button"
          className="treino-delete-button"
          onClick={() => handleExcluirAnamnese(anamnese.id)}
        >
          Excluir anamnese
        </button>
      </div>
    </div>
  </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

{pagina === "Avaliação Física" && (
  <div className="alunos-page">
    <section className="aluno-form-card">
      <h2>Avaliação física</h2>
      <p>Registre as medidas e acompanhe a evolução do aluno.</p>

      <label htmlFor="alunoAvaliacao">Selecionar aluno</label>
      <select
        id="alunoAvaliacao"
        value={alunoAvaliacaoSelecionado}
        onChange={(event) => {
          const id = event.target.value;
          setAlunoAvaliacaoSelecionado(id);
          setMensagemAvaliacao("");
          setErroAvaliacao("");
          carregarAvaliacoes(id);
        }}
        required
      >
        <option value="">Selecione um aluno</option>
        {alunos.map((aluno) => (
          <option key={aluno.id} value={aluno.id}>
            {aluno.nome}
          </option>
        ))}
      </select>

      <form onSubmit={handleCadastrarAvaliacao}>
  <label htmlFor="peso">Peso (kg)</label>
  <input
    id="peso"
    type="number"
    step="0.01"
    min="0"
    value={peso}
    onChange={(event) => setPeso(event.target.value)}
    placeholder="Ex.: 75.5"
  />

  <label htmlFor="altura">Altura (m)</label>
  <input
    id="altura"
    type="number"
    step="0.01"
    min="0"
    value={altura}
    onChange={(event) => setAltura(event.target.value)}
    placeholder="Ex.: 1.75"
  />

  <label htmlFor="percentualGordura">Percentual de gordura (%)</label>
  <input
    id="percentualGordura"
    type="number"
    step="0.01"
    min="0"
    max="100"
    value={percentualGordura}
    onChange={(event) =>
      setPercentualGordura(event.target.value)
    }
    placeholder="Ex.: 18"
  />

  <label htmlFor="braco">Braço (cm)</label>
  <input
    id="braco"
    type="number"
    step="0.01"
    min="0"
    value={braco}
    onChange={(event) => setBraco(event.target.value)}
    placeholder="Ex.: 35"
  />

  <label htmlFor="cintura">Cintura (cm)</label>
  <input
    id="cintura"
    type="number"
    step="0.01"
    min="0"
    value={cintura}
    onChange={(event) => setCintura(event.target.value)}
    placeholder="Ex.: 80"
  />

  <label htmlFor="quadril">Quadril (cm)</label>
  <input
    id="quadril"
    type="number"
    step="0.01"
    min="0"
    value={quadril}
    onChange={(event) => setQuadril(event.target.value)}
    placeholder="Ex.: 95"
  />

  <label htmlFor="coxa">Coxa (cm)</label>
  <input
    id="coxa"
    type="number"
    step="0.01"
    min="0"
    value={coxa}
    onChange={(event) => setCoxa(event.target.value)}
    placeholder="Ex.: 55"
  />

  <label htmlFor="observacoesAvaliacao">Observações</label>
  <textarea
    id="observacoesAvaliacao"
    rows={3}
    value={observacoesAvaliacao}
    onChange={(event) =>
      setObservacoesAvaliacao(event.target.value)
    }
    placeholder="Informações adicionais sobre a avaliação"
  />

  <div className="acoes-item">
    <button
      type="submit"
      disabled={
        salvandoAvaliacao || !alunoAvaliacaoSelecionado
      }
    >
      {salvandoAvaliacao
        ? "Salvando..."
        : avaliacaoEditando
          ? "Salvar alterações"
          : "Salvar avaliação"}
    </button>

    {avaliacaoEditando && (
      <button
        type="button"
        onClick={cancelarEdicaoAvaliacao}
      >
        Cancelar edição
      </button>
    )}
  </div>
</form>

{mensagemAvaliacao && (
  <p className="aluno-success">{mensagemAvaliacao}</p>
)}

{erroAvaliacao && (
  <p className="aluno-error">{erroAvaliacao}</p>
)}

{alunos.length === 0 && !carregandoAlunos && (
  <p className="aluno-error">
    Cadastre um aluno antes de realizar uma avaliação.
  </p>
)}
</section>

    <section className="aluno-list-card">
      <div className="aluno-list-header">
        <div>
          <h2>Avaliações cadastradas</h2>
          <p>Histórico de avaliações do aluno selecionado.</p>
        </div>

        <button
          type="button"
          className="refresh-button"
          onClick={() =>
            carregarAvaliacoes(alunoAvaliacaoSelecionado)
          }
          disabled={
            carregandoAvaliacao || !alunoAvaliacaoSelecionado
          }
        >
          {carregandoAvaliacao ? "Carregando..." : "Atualizar"}
        </button>
      </div>

      {!alunoAvaliacaoSelecionado ? (
        <p>Selecione um aluno para consultar suas avaliações.</p>
      ) : carregandoAvaliacao ? (
        <p>Carregando avaliações...</p>
      ) : erroAvaliacao && avaliacoes.length === 0 ? (
        <p className="aluno-error">{erroAvaliacao}</p>
      ) : avaliacoes.length === 0 ? (
        <p>Nenhuma avaliação cadastrada para este aluno.</p>
      ) : (
        <div className="aluno-list">
          {avaliacoes.map((avaliacao) => (
            <article className="aluno-item" key={avaliacao.id}>
    <div className="aluno-avatar">⚖</div>

    <div className="aluno-info">
      <h3>
        {alunos.find(
          (aluno) =>
            String(aluno.id) === alunoAvaliacaoSelecionado
        )?.nome || "Aluno"}
      </h3>

      <p>
        <strong>Data:</strong>{" "}
        {avaliacao.data
          ? new Date(avaliacao.data).toLocaleDateString("pt-BR")
          : "Não informada"}
      </p>

      <p>
        <strong>Peso:</strong>{" "}
        {avaliacao.peso != null
          ? `${avaliacao.peso} kg`
          : "Não informado"}
      </p>

      <p>
        <strong>Altura:</strong>{" "}
        {avaliacao.altura != null
          ? `${avaliacao.altura} m`
          : "Não informada"}
      </p>

      <p>
        <strong>Gordura corporal:</strong>{" "}
        {avaliacao.percentualGordura != null
          ? `${avaliacao.percentualGordura}%`
          : "Não informado"}
      </p>

      <p>
        <strong>Braço:</strong>{" "}
        {avaliacao.braco != null
          ? `${avaliacao.braco} cm`
          : "Não informado"}
      </p>

      <p>
        <strong>Cintura:</strong>{" "}
        {avaliacao.cintura != null
          ? `${avaliacao.cintura} cm`
          : "Não informada"}
      </p>

      <p>
        <strong>Quadril:</strong>{" "}
        {avaliacao.quadril != null
          ? `${avaliacao.quadril} cm`
          : "Não informado"}
      </p>

      <p>
        <strong>Coxa:</strong>{" "}
        {avaliacao.coxa != null
          ? `${avaliacao.coxa} cm`
          : "Não informada"}
      </p>

      <p>
        <strong>Observações:</strong>{" "}
        {avaliacao.observacoes || "Nenhuma"}
      </p>

      <div className="treino-actions">
        <button
          type="button"
          onClick={() => iniciarEdicaoAvaliacao(avaliacao)}
        >
          Editar avaliação
        </button>

        <button
          type="button"
          className="treino-delete-button"
          onClick={() => handleExcluirAvaliacao(avaliacao.id)}
        >
          Excluir avaliação
        </button>
      </div>
    </div>
  </article>
          ))}
        </div>
      )}
    </section>
  </div>
)}


        {/* COMENTÁRIOS DOS ALUNOS */}
        {pagina === "Comentários" && (
          <section className="aluno-list-card">
            <div className="aluno-list-header">
              <div>
                <h2>Comentários dos alunos</h2>
                <p>
                  {comentariosNaoLidos} não lido(s) de{" "}
                  {comentariosRecebidos.length} comentário(s).
                </p>
              </div>

              <div className="comentarios-acoes">
                <select
                  value={filtroComentarios}
                  onChange={(event) => setFiltroComentarios(event.target.value)}
                >
                  <option value="TODOS">Todos</option>
                  <option value="NAO_LIDOS">Não lidos</option>
                  <option value="EVOLUCAO">Evolução</option>
                  <option value="DUVIDA">Dúvidas</option>
                </select>

                <button
                  type="button"
                  className="refresh-button"
                  onClick={carregarComentariosRecebidos}
                  disabled={carregandoRecebidos}
                >
                  {carregandoRecebidos ? "Carregando..." : "Atualizar"}
                </button>
              </div>
            </div>

            {carregandoRecebidos && comentariosRecebidos.length === 0 ? (
              <p>Carregando comentários...</p>
            ) : erroRecebidos ? (
              <p className="aluno-error">{erroRecebidos}</p>
            ) : comentariosFiltrados.length === 0 ? (
              <p>Nenhum comentário encontrado.</p>
            ) : (
              <ul className="comentarios-lista">
                {comentariosFiltrados.map((comentario) => (
                  <li
                    className={`comentario-item ${
                      comentario.lido ? "" : "nao-lido"
                    }`}
                    key={comentario.id}
                  >
                    <div className="comentario-item-topo">
                      <span className="comentario-aluno">
                        <span className="comentario-avatar">
                          {(comentario.aluno?.nome || "A")
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                        {comentario.aluno?.nome || "Aluno"}
                      </span>

                      <span
                        className={`comentario-badge ${
                          comentario.tipo === "DUVIDA" ? "duvida" : "evolucao"
                        }`}
                      >
                        {comentario.tipo === "DUVIDA" ? "Dúvida" : "Evolução"}
                      </span>

                      <span className="comentario-data">
                        {formatarDataHora(comentario.createdAt)}
                      </span>
                    </div>

                    <p className="comentario-texto">{comentario.mensagem}</p>

                    <div className="comentario-acoes">
                      <button
                        type="button"
                        className="comentario-lido-btn"
                        onClick={() => handleAlternarLido(comentario)}
                      >
                        {comentario.lido
                          ? "Marcar como não lido"
                          : "Marcar como lido"}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

      </main>
    </div>
  );
}

export default App;