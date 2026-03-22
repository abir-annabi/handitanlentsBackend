export class ErreurApi extends Error {
  public readonly statutHttp: number;

  constructor(message: string, statutHttp = 400) {
    super(message);
    this.name = "ErreurApi";
    this.statutHttp = statutHttp;
  }
}
