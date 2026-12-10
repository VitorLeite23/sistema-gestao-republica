const { criarEstrategiaMulta } = require('./multaStrategy');

const processarAtrasoDeTarefa = async (tarefaId, dependencias = {}) => {
    const prisma = dependencias.prisma || require('../config/prisma');
    const punicoesModel = dependencias.punicoesModel || require('../models/punicoesModel');
    const estrategiaMulta = dependencias.estrategiaMulta || criarEstrategiaMulta();
    const agora = dependencias.agora || new Date();

    const tarefa = await prisma.tarefas.findUnique({
        where: { id: parseInt(tarefaId) },
        include: { tarefas_responsaveis: true }
    });

    if (!tarefa || tarefa.status === 'Atrasada') return;

    await prisma.tarefas.update({
        where: { id: parseInt(tarefaId) },
        data: { status: 'Atrasada' }
    });

    if (tarefa.tarefas_responsaveis && tarefa.tarefas_responsaveis.length > 0) {
        const punicoesData = [];

        for (const responsavel of tarefa.tarefas_responsaveis) {
            const jaPunido = await punicoesModel.existePunicaoParaTarefaEMembro(
                tarefa.id,
                responsavel.membro_id
            );
            if (jaPunido) continue;

            const reincidenciasNoMes = await punicoesModel.contarPunicoesNoMes(
                responsavel.membro_id,
                agora
            );
            const valorMulta = estrategiaMulta.calcular(reincidenciasNoMes);

            punicoesData.push({
                membro_id: responsavel.membro_id,
                tarefa_id: tarefa.id,
                motivo: `Sistema automático: Atraso na tarefa "${tarefa.titulo}"`,
                valor: valorMulta,
                data_aplicacao: agora
            });
        }

        if (punicoesData.length > 0) {
            await punicoesModel.criarEmLote(punicoesData);
        }
    }
};

module.exports = { processarAtrasoDeTarefa };