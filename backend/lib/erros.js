class ErroHttp extends Error {
  constructor(status, mensagem, campos = null) {
    super(mensagem);
    this.name = 'ErroHttp';
    this.status = status;
    this.campos = campos;
  }
}

export { ErroHttp };
