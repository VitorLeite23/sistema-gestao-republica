const prisma = require('../config/prisma');

const buscarTodas = async () => {
    return await prisma.punicoes.findMany();
};

const buscarPorId = async (id) => {
    return await prisma.punicoes.findUnique({
        where: { id: parseInt(id) }
    });
};

const criar = async (dadosPunicao) => {
    return await prisma.punicoes.create({
        data: dadosPunicao
    });
};

const criarEmLote = async (punicoesData) => {
    return await prisma.punicoes.createMany({
        data: punicoesData
    });
};

const atualizar = async (id, dadosPunicao) => {
    return await prisma.punicoes.update({
        where: { id: parseInt(id) },
        data: dadosPunicao
    });
};

const deletar = async (id) => {
    return await prisma.punicoes.delete({
        where: { id: parseInt(id) }
    });
};

const contarPunicoesNoMes = async (membroId, dataReferencia = new Date()) => {
    const inicioMes = new Date(dataReferencia.getFullYear(), dataReferencia.getMonth(), 1, 0, 0, 0, 0);
    const inicioProximoMes = new Date(dataReferencia.getFullYear(), dataReferencia.getMonth() + 1, 1, 0, 0, 0, 0);

    return await prisma.punicoes.count({
        where: {
            membro_id: parseInt(membroId),
            data_aplicacao: {
                gte: inicioMes,
                lt: inicioProximoMes
            }
        }
    });
};

const existePunicaoParaTarefaEMembro = async (tarefaId, membroId) => {
    const existente = await prisma.punicoes.findFirst({
        where: {
            tarefa_id: parseInt(tarefaId),
            membro_id: parseInt(membroId)
        }
    });
    return Boolean(existente);
};

module.exports = {
    buscarTodas,
    buscarPorId,
    criar,
    criarEmLote,
    atualizar,
    deletar,
    contarPunicoesNoMes,
    existePunicaoParaTarefaEMembro
};