import { People } from "../people/people.model";


export interface Employee {
  idEmployee?: number;
  /** Alias del identificador en respuestas antiguas de la API. */
  id_employee?: number;
  people: People;
  hireDate: string; // o Date si quieres convertirlo luego
  salary: number;
  status: boolean;
}
