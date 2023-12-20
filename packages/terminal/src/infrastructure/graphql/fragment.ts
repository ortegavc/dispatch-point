import { gql } from '@apollo/client';


export const DESPACHO_CREATE_FIELDS = gql`
    fragment despachoCreateFields on DespachoResult {
        code
        message
        status
    }
`

export const PRODUCTO_BODEGA_COLLECTION_FIELDS = gql`
    fragment productoBodegaCollectionFields on ProductoBodegaCollectionType {
        data {
            bodega_id
            bodega {
                descripcion
                nombre
            }
            producto {
                codigoproducto
                estado
                id
                nombre
                nombrecomercial
                manejacaducidad
                manejalote
                unidadmedida_id
            }
        }
        pageInfo {
            count
            hasNextPage
            hasPreviousPage
            limit
            offset
        }
    }
`

export const PRODUCTO_BY_CODIGO_FIELDS = gql`
    fragment productoByCodigoFields on ProductoAdministracion {
        codigobarras
        codigoproducto
        descripcion
        estado
        id
        manejalote
        nombre
        nombrecomercial
        unidadmedida_id
    }
`

export const PRODUCTO_STOCK_BODEGA_FIELDS = gql`
    fragment productoStockBodegaFields on ProductoStockBodegaStock{        
        bodega_id
        producto_id
        saldo
        saldodisponible
        stockcomprometido
        stockdespacho
        stockinicial
        valorpromedio        
    }
`

export const STOCK_PRODUCTO_BODEGA_FIELDS = gql`
    fragment stockProductoBodegaFields on StockProductoBodegaList
    {        
        CANTIDAD
        CANTIDADDISTRIBUIDA
        CODIGOPRODUCTO
        COSTO
        FECHACADUCIDAD
        LOTEID
        NOMBRE
        NUMEROLOTE
        PRODUCTOID
        UNIDADMEDIDAABREVIATURA
        UNIDADMEDIDAID
        UNIDADMEDIDANOMBRE
    }
`

export const RECETA_ELECTRONICA_FIELDS = gql`
    fragment recetaElectronicaFields on Receta {
                id
                oid
                acompaniante
                acompaniante_cedula
                fecha_caducidad
                fecha_receta
                numero_receta
                paciente {
                    apellidos
                    fecha_nacimiento
                    identificacion
                    nombres
                    tipo_identificacion_id
                }
                prescriptor {
                    apellidos
                    fecha_nacimiento
                    identificacion
                    nombres
                }
                recetaDetalle {
                    cantidad_dispensada
                    cantidad_prescrita
                    duracion_tratamiento
                    id
                    medicamento_sku
                    oid
                    producto {
                        codigoproducto
                        id
                        manejalote
                        nombre
                        productostockbodega {
                            producto_id
                            saldo
                            bodega_id
                        }
                        unidadmedidaproducto {
                            abreviatura
                            id
                            nombre
                        }
                    }                    
                }
            }
       `

export const TERMINAL_USUARIO_FIELDS = gql`
       fragment terminalUsuarioListFields on TerminalUsuarioList {
           terminal_id
           usuario_id
           terminal {
                  nombre
                  estado
                  id
                  enuso
                  recetaelectronica
                  anchoimpresion
                cttipoimpresion {
                    id
                    nombre
                }
                entidad {
                    id
                    nombre
                    direccion
                      }
               bodega {
                   codigo
                   id
                   nombre
               },

           }
       }
   `
export const TURNO_OPEN_FIELDS = gql`
    fragment turnoOpenCreateFields on Turno {
        terminal_id
        estado
        fechacierre
        fechainicio
        id
        numerodispensacion
        numeroturno
        observacioncierre
    }
`

export const TURNO_CLOSE = gql`
    fragment turnoCloseCreateFields on Turno {
        terminal_id,
        observacioncierre
    }
`

export const PACIENTE_IDENTIFCACION_FIELDS = gql`
    fragment pacienteIdentificacionFields on Paciente {
        id
        identificacion
        nombre
    }
`


export const DESPACHO_COLLECTION_FIELDS = gql`
    fragment despachoCollectionFields on DespachoCollectionType
    {
       data 
       {
            id
            tipotransaccion_id
            tipotransaccion{
                id 
                nombre
            }
            tipodocumento_id
            entidadorigen{
                id
                nombre
                unicodigo
            }
            ejercicio
            periodo
            fechaegreso
            documentorespaldo
            numerotransaccion
            usuariocreacion_id
            usuariocreacion{
                nombre
                nombres
                nombreusuario
                apellidos
            }
            turno_id
            turno{
                id
                numerodispensacion
                numeroturno
                fechainicio
                fechacierre
                terminal{
                    nombre
                    codigo
                }
            }
            colaborador{
                nombre
                identificacion
            }
        }
        pageInfo 
        {
            count
            hasNextPage
            hasPreviousPage
            limit
            offset
        }

    }

`

export const DESPACHO_LIST_FIELDS = gql`
    fragment despachoListFields on Despacho {
        bodegaorigen_id
        colaborador_id
        documentorespaldo
        ejercicio
        entidadorigen_id
        fechaegreso
        id
        numerotransaccion
        emisor
        periodo
        tipodocumento_id
        tipotransaccion_id
        turno_id
        identificareceptor
        nombrereceptor
        bodegaorigen {
            id
            nombre
        }
        colaborador {
            identificacion
            nombre
        }
        egresodetalle {            
            cantidaddespachada
            cantidadrequerida
            costo
            id
            producto_id
            lote {
                fechacaducidad
                id
                numerolote
            }
            producto {
                codigoproducto
                id
                nombre
                unidadmedidaproducto {
                    abreviatura
                    nombre
                }
            }
        }
        entidadorigen {
            nombre
            unicodigo
            direccion
        }
        tipotransaccion {
            id
            nombre
        }
        turno {
            numerodispensacion
            numeroturno
            terminal_id
            terminal {
                id
                nombre
            }
        }
        usuariocreacion {
            apellidos
            estado
            id
            nombre
            nombres
            nombreusuario
        }
    }
`

