import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@presentation/stores";
import {
    addTerminal,
    updateDespacho,
    setDatagridPaginationLimit,
    setDatagridPaginationOffset,
    setDataGridRecord,
    setPageinfo,
} from "@presentation/actions";
import { graphql, Datatable, Loader } from "@msp/shared";
import { SearchDespacho } from "./components/forms";
import { Constantes } from "../../../../shared/src/helper/constantes";
import { ViewDespacho } from "@presentation/views/components/forms/viewDespacho";
import { BotonImprimir } from "@presentation/views/imprimir/botonImprimir";
import { IDespacho, IProducto } from "@domain/models";

interface IGridValues {
    name: string;
    selector: string | null;
    type: string;
    visible: boolean | null;
    sortable?: boolean | null;
    width: string | null;
    status?: string | null;
}

export const Despachos = () => {
    const dispatch = useDispatch();

    const {
        datagridLimit,
        datagridOffset,
        filtroSearch,
        dataGridRecord,
        pageInfo,
        datagridWhere,
        viewDrawer,
        cache,
        datosBusquedaFiltro,
    }: any = useSelector<RootState>((state) => state.utilitario);
    const datosDespacho = useSelector((state: RootState) => state.despacho);
    const [defaultValues] = useState<IDespacho>(datosDespacho);
    const { useDespachoCollectionLazyQuery } = graphql;
    const [getDespachoCollectionLazyQuery, { loading }] = useDespachoCollectionLazyQuery();
    const [loadingSearchDespachos, setLoadingSearchDespachos] = useState<boolean>(false);
    const [modalViewOpen, setModalViewOpen] = useState<boolean>(false);
    const [row, setRow] = useState<any>(null);
    const [mensajeGridDespachos, setMensajeGridDespachos] = useState<string>("");
    const [recetaProductos, setRecetaProductos] = useState<IProducto[]>([]);
    const botonImprimirRef = React.useRef<any>(null);
    const { useDespachoLazyQuery } = graphql;
    const [getDespachoLazyQuery, { loadingDataPrint }] = useDespachoLazyQuery();
    const openView = (row: any) => {
        console.log(row);
        setModalViewOpen(true);
        setRow(row);
    };

    const imprimir = async (row: any) => {
        const dataProductos = await getDespachoLazyQuery({
            variables: {
                id: row?.id,
            },
            onCompleted: (data: any) => {
                const { entidadorigen, bodegaorigen, turno, usuariocreacion } = data.despacho;

                //Llenamos los datos de la receta
                dispatch(
                    updateDespacho({
                        numeroreceta: data.despacho.documentorespaldo,
                        identificareceptor: data.despacho.identificareceptor,
                        nombrereceptor: data.despacho.nombrereceptor,
                        recetaelectronica: 0,
                        paciente: {
                            id: 0,
                            cttipoidentificacion_id: 0,
                            identificacion: data.despacho.colaborador?.identificacion,
                            nombre: data.despacho.colaborador?.nombre,
                        },
                        oid: "",
                        turno_id: 0,
                        despachodetalle: [],
                    })
                );
                //Llenamos el storage del datos de la terminal
                dispatch(
                    addTerminal({
                        entidad: {
                            id: 0,
                            nombre: entidadorigen.nombre,
                            unicodigo: entidadorigen.unicodigo,
                            direccion: entidadorigen.direccion,
                        },
                        bodega: {
                            id: 0,
                            codigo: bodegaorigen.id,
                            nombre: bodegaorigen.nombre,
                        },
                        turno: {
                            id: 0,
                            numeroturno: turno.numeroturno,
                            numerodispensacion: turno.numerodispensacion,
                            estado: true,
                            fechainicio: null,
                            usuario: usuariocreacion.nombres,
                            idUsuario: usuariocreacion.id,
                            rolUsuario: "",
                        },
                        id: -1, //Necesario poner negativo para ocultar el botón imprimir
                        nombre: turno.terminal.nombre,
                        recetaElectronica: true,
                    })
                );
            },
        });

        //Llenamos el detalle

        const { egresodetalle } = dataProductos.data.despacho;
        if (egresodetalle) {
            const datosProductos: IProducto[] = await egresodetalle?.map((item: any) => ({
                id: item.producto.id,
                codigoproducto: item.producto.codigoproducto,
                nombre: item.producto.nombre,
                unidadmedida_id: item.producto.unidadmedidaproducto.nombre,
                cantidadrequerida: item.cantidadrequerida,
                cantidaddespachada: item.cantidaddespachada,
                estado: true,
                manejaLote: true,
                stock: 0,
                lotes: [
                    {
                        CANTIDAD: 0,
                        CANTIDADDISTRIBUIDA: 0,
                        CODIGOPRODUCTO: 0,
                        COSTO: item.costo,
                        FECHACADUCIDAD: item.lote.fechacaducidad,
                        FECHAELABORACION: item.lote.numerolote,
                        LOTEID: item.lote.id,
                        NOMBRE: "",
                        NUMEROLOTE: "",
                        PRODUCTOID: "",
                        UNIDADMEDIDAABREVIATURA: "",
                        UNIDADMEDIDAID: "",
                        UNIDADMEDIDANOMBRE: "",
                    },
                ],
            }));

            if (Array.isArray(datosProductos)) {
                setRecetaProductos(datosProductos);
            }

            botonImprimirRef.current.handlePrint();
        }
    };

    const columns: IGridValues[] = [
        { name: "Id", selector: "id", type: "integer", visible: false, sortable: true, width: "0%" },
        { name: "N°", selector: "num", type: "string", visible: true, width: "50px" },
        {
            name: "Número Despacho",
            selector: "numerotransaccion",
            type: "string",
            visible: true,
            sortable: true,
            width: "150px",
        },
        {
            name: "Paciente",
            selector: "colaborador.nombre",
            type: "string",
            visible: true,
            sortable: true,
            width: "150px",
        },
        { name: "Fecha", selector: "fechaegreso", type: "date", visible: true, sortable: true, width: "150px" },
        {
            name: "Punto Despacho",
            selector: "turno.terminal.nombre",
            type: "string",
            visible: true,
            sortable: true,
            width: "150px",
        },
        { name: "Turno", selector: "turno.numeroturno", type: "string", visible: true, sortable: true, width: "100px" },
        {
            name: "Número Receta",
            selector: "documentorespaldo",
            type: "string",
            visible: true,
            sortable: true,
            width: "150px",
        },
        {
            name: "Tipo Transacción",
            selector: "tipotransaccion.nombre",
            type: "string",
            visible: true,
            sortable: true,
            width: "150px",
        },
        {
            name: "Usuario Despacho",
            selector: "usuariocreacion.nombre",
            type: "string",
            visible: true,
            sortable: true,
            width: "150px",
        },
        { name: "Acciones", selector: "acciones", type: "string", visible: true, width: "75px" },
    ];

    useEffect(() => {
        dispatch(setPageinfo({ count: 0, hasNextPage: false, hasPreviousPage: false, limit: 10, offset: 0 }));
    }, []);

    useEffect(() => {
        getDespachoCollectionLazyQuery({
            variables: {
                inputPagination: {
                    limit: datagridLimit,
                    offset: datagridOffset,
                },
                inputWhere: datagridWhere
                    ? datagridWhere
                    : {
                          // entidadorigen_id: {is: parseFloat(localStorage.getItem('unicodigoEntidad') as any)},
                          usuariocreacion_id: { contains: sessionStorage.getItem("usuarioId_terminal") },
                          tipotransaccion_id: { is: Constantes.TIPO_TRANSACCION_EGRESO_DESPACHO_PACIENTE },
                      },
                inputOrder: {
                    desc: "id",
                },
            },
            fetchPolicy: cache,
            onCompleted: (c: any) => {
                const pageInfo = c.despachoCollection.pageInfo;
                dispatch(
                    setPageinfo({
                        count: pageInfo.count,
                        hasNextPage: pageInfo.hasNextPage,
                        hasPreviousPage: pageInfo.hasPreviousPage,
                        limit: pageInfo.limit,
                        offset: pageInfo.offset,
                    })
                );
                dispatch(setDataGridRecord({ dataGridRecord: c.despachoCollection.data }));
            },
        });
    }, [datagridLimit, datagridOffset, datagridWhere]);

    const cerrarViewModal = () => {
        setModalViewOpen(false);
        setRow(null);
    };

    const reiniciarDespacho = () => {        
        dispatch(updateDespacho(defaultValues));
    };

    return (
        <>
            <BotonImprimir recetaProductos={recetaProductos} ref={botonImprimirRef} reiniciarForm={() => reiniciarDespacho()} />
            <div className="p-8 pb-2 pt-2 w-full grid grid-cols-2">
                <legend className="text-blue-500 justify-start p-2 text-lg font-semibold">Lista de Despachos</legend>
                <div className="justify-center grid grid-cols-1 md:grid-cols-1">
                    <SearchDespacho
                        datagridLimit={datagridLimit}
                        datagridOffset={datagridOffset}
                        dispatch={dispatch}
                        placeholder="Filtrar por:"
                        setDataGridRecord={setDataGridRecord}
                        setMensajeGridDespachos={setMensajeGridDespachos}
                        loadingSearchDespachos={loadingSearchDespachos}
                        setLoadingSearchDespachos={setLoadingSearchDespachos}
                    />
                    {loadingSearchDespachos && <Loader />}
                </div>
            </div>
            <div className="p-8 pt-0 grid grid-cols-1 w-full">
                <fieldset className="border p-2 pb-0 pt-0 w-full grid grid-cols-1 rounded-lg">
                    <Datatable
                        dispatch={dispatch}
                        datos={dataGridRecord}
                        pageInfo={pageInfo}
                        cabecera={columns}
                        onClickView={openView}
                        load={loading}
                        fixed={true}
                        estados=""
                        metodos={{ setDatagridPaginationLimit, setDatagridPaginationOffset }}
                        variables={{ datagridLimit, datagridOffset, datosBusquedaFiltro, filtroSearch }}
                        viewDrawer={viewDrawer}
                        exportcsv={true}
                        onView={true}
                        onPrint={true}
                        onClickPrint={imprimir}
                        view={<ViewDespacho isOpen={modalViewOpen} despacho={row} cancelar={cerrarViewModal} />}
                    />
                </fieldset>
            </div>
        </>
    );
};
