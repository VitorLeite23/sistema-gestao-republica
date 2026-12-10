const parseNumero = (valor, padrao) => {
  const convertido = Number(valor);
  return Number.isFinite(convertido) && convertido >= 0 ? convertido : padrao;
};

const obterConfigMultas = () => ({
  valorBase: parseNumero(process.env.MULTA_VALOR_BASE, 15.0),
  acrescimoPercentual: parseNumero(process.env.MULTA_ACRESCIMO_PERCENTUAL, 0.25)
});

module.exports = { obterConfigMultas };