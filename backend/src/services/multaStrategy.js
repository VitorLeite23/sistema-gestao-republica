const { obterConfigMultas } = require('../config/multas');

class MultaEscalonadaReincidenciaStrategy {
  constructor({ valorBase, acrescimoPercentual }) {
    this.valorBase = Number(valorBase);
    this.acrescimoPercentual = Number(acrescimoPercentual);
  }

  calcular(reincidenciasNoMes = 0) {
    const atrasosAnteriores = Math.max(0, Number(reincidenciasNoMes) || 0);
    const multiplicador = 1 + this.acrescimoPercentual * atrasosAnteriores;
    return Number((this.valorBase * multiplicador).toFixed(2));
  }
}

const criarEstrategiaMulta = (configPersonalizada) => {
  const config = configPersonalizada || obterConfigMultas();
  return new MultaEscalonadaReincidenciaStrategy(config);
};

module.exports = {
  MultaEscalonadaReincidenciaStrategy,
  criarEstrategiaMulta
};