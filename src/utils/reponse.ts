import { Response } from "express";

export const reponseSucces = (reponse: Response, statutHttp: number, message: string, donnees?: unknown) =>
  reponse.status(statutHttp).json({
    message,
    donnees,
  });

export const reponseErreur = (reponse: Response, statutHttp: number, message: string) =>
  reponse.status(statutHttp).json({
    error: message,
  });
