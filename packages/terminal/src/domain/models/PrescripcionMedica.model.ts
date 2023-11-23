// Modelo de datos para la pantalla de despacho de recetas
export interface IDespacho {
    numeroreceta: string;
    identificareceptor: string | null;
    nombrereceptor: string | null;
    emisor: string | null;
    recetaelectronica: number;
    paciente: IDespachoPaciente;
    oid: string;
    observacion: string;
    turno_id: number;
    despachodetalle: IDespachoDetalle[];
}

export interface IDespachoDetalle {
    cantidaddespachada: number;
    cantidaddispensada: number;
    cantidadrequerida: number;
    lote_id: number;
    producto_id: number;
    receta_oid: string;
}

export interface IDespachoPaciente {
    id: number | null;
    cttipoidentificacion_id: number;
    identificacion: string;
    nombre: string;
}

/**
 * IMPLEMENTACIÓN DE LA CLASE
 */

export class PrescripcionMedica implements IDespacho {
    numeroreceta: string;
    identificareceptor: string;
    nombrereceptor: string;
    emisor: string;
    recetaelectronica: number;
    paciente: IDespachoPaciente;
    oid: string;
    observacion: string;
    turno_id: number;
    despachodetalle: IDespachoDetalle[];

    constructor(
        numeroreceta: string,
        identificareceptor: string,
        nombrereceptor: string,
        emisor: string,
        recetaelectronica: number,
        paciente: IDespachoPaciente,
        oid: string,
        observacion: string,
        turno_id: number,
        despachodetalle: IDespachoDetalle[]
    ) {
        this.numeroreceta = numeroreceta;
        this.identificareceptor = identificareceptor;
        this.nombrereceptor = nombrereceptor;
        this.emisor = emisor;
        this.recetaelectronica = recetaelectronica;
        this.paciente = paciente;
        this.oid = oid;
        this.observacion = observacion;
        this.turno_id = turno_id;
        this.despachodetalle = despachodetalle;
    }
}

/**
 * INICIALIZACIÓN DE LA CLASE
 */
const pacientePersona: IDespachoPaciente = {
    id: null,
    cttipoidentificacion_id: 49,
    identificacion: "",
    nombre: "",
};

export const initialState: IDespacho = {
    numeroreceta: "",
    identificareceptor: "",
    nombrereceptor: "",
    emisor: "",
    recetaelectronica: 0,
    paciente: pacientePersona,
    oid: "",
    observacion: "",
    turno_id: 125,
    despachodetalle: [],
};
