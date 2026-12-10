const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  MultaEscalonadaReincidenciaStrategy,
  criarEstrategiaMulta
} = require('../src/services/multaStrategy');
const { processarAtrasoDeTarefa } = require('../src/services/tarefasService');

function criarDependenciasEmMemoria(tarefasIniciais = [], punicoesIniciais = []) {
  const tarefas = tarefasIniciais.map((t) => ({ ...t }));
  const punicoes = punicoesIniciais.map((p) => ({ ...p }));

  const prismaFake = {
    tarefas: {
      findUnique: async ({ where }) => tarefas.find((t) => t.id === where.id) || null,
      update: async ({ where, data }) => {
        const tarefa = tarefas.find((t) => t.id === where.id);
        if (tarefa) Object.assign(tarefa, data);
        return tarefa;
      }
    }
  };

  const punicoesModelFake = {
    contarPunicoesNoMes: async (membroId, dataReferencia) => {
      const anoRef = dataReferencia.getFullYear();
      const mesRef = dataReferencia.getMonth();
      return punicoes.filter((p) => {
        const d = new Date(p.data_aplicacao);
        return (
          p.membro_id === membroId &&
          d.getFullYear() === anoRef &&
          d.getMonth() === mesRef
        );
      }).length;
    },
    existePunicaoParaTarefaEMembro: async (tarefaId, membroId) => {
      return punicoes.some((p) => p.tarefa_id === tarefaId && p.membro_id === membroId);
    },
    criarEmLote: async (dados) => {
      for (const item of dados) {
        punicoes.push({
          id: punicoes.length + 1,
          ...item
        });
      }
      return { count: dados.length };
    }
  };

  return { prismaFake, punicoesModelFake, tarefas, punicoes };
}

describe('M02 - Calculo de multa configuravel e escalonada por reincidencia', () => {
  it('1. Aplica o valor base no 1o atraso do morador no mes', () => {
    const estrategia = new MultaEscalonadaReincidenciaStrategy({
      valorBase: 15,
      acrescimoPercentual: 0.25
    });

    const valor = estrategia.calcular(0);
    assert.equal(valor, 15);
  });

  it('2. Aplica acrescimo percentual a partir do 2o atraso no mesmo mes', () => {
    const estrategia = new MultaEscalonadaReincidenciaStrategy({
      valorBase: 15,
      acrescimoPercentual: 0.25
    });

    assert.equal(estrategia.calcular(1), 18.75);
    assert.equal(estrategia.calcular(2), 22.5);
  });

  it('3. Reincidencia de mes anterior nao conta para o mes atual', async () => {
    const { prismaFake, punicoesModelFake, punicoes } = criarDependenciasEmMemoria(
      [
        {
          id: 10,
          titulo: 'Limpar cozinha',
          status: 'Pendente',
          tarefas_responsaveis: [{ membro_id: 1 }]
        }
      ],
      [
        {
          id: 1,
          membro_id: 1,
          tarefa_id: 9,
          motivo: 'Atraso em novembro',
          valor: 15,
          data_aplicacao: new Date('2026-11-20T12:00:00Z')
        }
      ]
    );

    const estrategia = criarEstrategiaMulta({ valorBase: 15, acrescimoPercentual: 0.25 });
    await processarAtrasoDeTarefa(10, {
      prisma: prismaFake,
      punicoesModel: punicoesModelFake,
      estrategiaMulta: estrategia,
      agora: new Date('2026-12-10T12:00:00Z')
    });

    const novaPunicao = punicoes.find((p) => p.tarefa_id === 10);
    assert.ok(novaPunicao);
    assert.equal(novaPunicao.valor, 15);
  });

  it('4. Mudar a configuracao nao altera o valor de multas ja geradas', async () => {
    const { prismaFake, punicoesModelFake, punicoes } = criarDependenciasEmMemoria(
      [
        {
          id: 1,
          titulo: 'Lavar area externa',
          status: 'Pendente',
          tarefas_responsaveis: [{ membro_id: 2 }]
        },
        {
          id: 2,
          titulo: 'Tirar lixo',
          status: 'Pendente',
          tarefas_responsaveis: [{ membro_id: 2 }]
        }
      ]
    );

    const estrategiaAntiga = criarEstrategiaMulta({ valorBase: 15, acrescimoPercentual: 0.25 });
    await processarAtrasoDeTarefa(1, {
      prisma: prismaFake,
      punicoesModel: punicoesModelFake,
      estrategiaMulta: estrategiaAntiga,
      agora: new Date('2026-12-05T12:00:00Z')
    });

    const estrategiaNova = criarEstrategiaMulta({ valorBase: 30, acrescimoPercentual: 0.5 });
    await processarAtrasoDeTarefa(2, {
      prisma: prismaFake,
      punicoesModel: punicoesModelFake,
      estrategiaMulta: estrategiaNova,
      agora: new Date('2026-12-10T12:00:00Z')
    });

    assert.equal(punicoes[0].valor, 15);
    assert.equal(punicoes[1].valor, 45);
  });

  it('5. Gera uma unica multa por responsavel e tarefa', async () => {
    const { prismaFake, punicoesModelFake, punicoes } = criarDependenciasEmMemoria(
      [
        {
          id: 20,
          titulo: 'Comprar produtos de limpeza',
          status: 'Pendente',
          tarefas_responsaveis: [{ membro_id: 3 }]
        }
      ],
      [
        {
          id: 1,
          membro_id: 3,
          tarefa_id: 20,
          motivo: 'Punicao ja existente',
          valor: 15,
          data_aplicacao: new Date('2026-12-08T12:00:00Z')
        }
      ]
    );

    const estrategia = criarEstrategiaMulta({ valorBase: 15, acrescimoPercentual: 0.25 });
    await processarAtrasoDeTarefa(20, {
      prisma: prismaFake,
      punicoesModel: punicoesModelFake,
      estrategiaMulta: estrategia,
      agora: new Date('2026-12-10T12:00:00Z')
    });

    const punicoesDaTarefa = punicoes.filter((p) => p.tarefa_id === 20 && p.membro_id === 3);
    assert.equal(punicoesDaTarefa.length, 1);
  });

  it('6. Tarefa com varios responsaveis gera uma multa para cada um conforme sua reincidencia', async () => {
    const { prismaFake, punicoesModelFake, punicoes } = criarDependenciasEmMemoria(
      [
        {
          id: 30,
          titulo: 'Faxina geral da sala',
          status: 'Pendente',
          tarefas_responsaveis: [{ membro_id: 1 }, { membro_id: 2 }]
        }
      ],
      [
        {
          id: 1,
          membro_id: 2,
          tarefa_id: 99,
          motivo: 'Atraso anterior no mesmo mes',
          valor: 15,
          data_aplicacao: new Date('2026-12-02T12:00:00Z')
        }
      ]
    );

    const estrategia = criarEstrategiaMulta({ valorBase: 15, acrescimoPercentual: 0.25 });
    await processarAtrasoDeTarefa(30, {
      prisma: prismaFake,
      punicoesModel: punicoesModelFake,
      estrategiaMulta: estrategia,
      agora: new Date('2026-12-10T12:00:00Z')
    });

    const punicaoMembro1 = punicoes.find((p) => p.tarefa_id === 30 && p.membro_id === 1);
    const punicaoMembro2 = punicoes.find((p) => p.tarefa_id === 30 && p.membro_id === 2);

    assert.equal(punicaoMembro1.valor, 15);
    assert.equal(punicaoMembro2.valor, 18.75);
  });
});