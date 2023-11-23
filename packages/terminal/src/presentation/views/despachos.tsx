import React, {forwardRef, useEffect, useRef, useState} from 'react';
import {useDispatch, useSelector} from "react-redux";
import {RootState} from "@presentation/stores";
import {
    setDatagridPaginationLimit,
    setDatagridPaginationOffset,
    setDataGridRecord,
    setPageinfo
} from "@presentation/actions";
import {graphql, Datatable, Loader} from "@msp/shared";
import {SearchDespacho} from "./components/forms";
import {Constantes} from "../../../../shared/src/helper/constantes";
import {ViewDespacho} from "@presentation/views/components/forms/viewDespacho";
import {BotonImprimir} from "@presentation/views/imprimir/botonImprimir";
import {IProducto} from "@domain/models";

interface IGridValues {
    name: string;
    selector: string | null
    type: string
    visible: boolean | null
    sortable?: boolean | null
    width: string | null,
    status?: string | null
};

export const Despachos = ()=> {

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
        datosBusquedaFiltro
    }: any = useSelector<RootState>((state) => state.utilitario);
    const {useDespachoCollectionLazyQuery} = graphql;
    const [getDespachoCollectionLazyQuery, {loading}] = useDespachoCollectionLazyQuery();
    const [loadingSearchDespachos, setLoadingSearchDespachos] = useState<boolean>(false);
    const [modalViewOpen, setModalViewOpen] = useState<boolean>(false);
    const [modalPDFOpen, setModalPDFOpen] = useState<boolean>(false);
    const [row, setRow] = useState<any>(null);
    const [mensajeGridDespachos, setMensajeGridDespachos] = useState<string>("");
    const botonImprimirRef = React.useRef<any>(null);

    const openView = (row: any) => {
        console.log(row);
        setModalViewOpen(true);
        setRow(row);
    };

    const openPDF = (row: any) => {
        // setModalPDFOpen(true);
        if (botonImprimirRef.current) {
            botonImprimirRef.current.handlePrint();
        }
        setRow(row);
    };


    const columns: IGridValues[] = [
        {name: 'Id', selector: 'id', type: "integer", visible: false, sortable: true, width: '0%'},
        {name: 'N°', selector: 'num', type: 'string', visible: true, width: '50px'},
        {
            name: 'Número Despacho',
            selector: 'numerotransaccion',
            type: 'string',
            visible: true,
            sortable: true,
            width: '150px'
        },
        {
            name: 'Paciente',
            selector: 'colaborador.nombre',
            type: "string",
            visible: true,
            sortable: true,
            width: '150px'
        },
        {name: 'Fecha', selector: 'fechaegreso', type: "date", visible: true, sortable: true, width: '150px'},
        {
            name: 'Punto Despacho',
            selector: 'turno.terminal.nombre',
            type: "string",
            visible: true,
            sortable: true,
            width: '150px'
        },
        {name: 'Turno', selector: 'turno.numeroturno', type: "string", visible: true, sortable: true, width: '100px'},
        {
            name: 'Número Receta',
            selector: 'documentorespaldo',
            type: 'string',
            visible: true,
            sortable: true,
            width: '150px'
        },
        {
            name: 'Tipo Transacción',
            selector: 'tipotransaccion.nombre',
            type: "string",
            visible: true,
            sortable: true,
            width: '150px'
        },
        {
            name: 'Usuario Despacho',
            selector: 'usuariocreacion.nombre',
            type: "string",
            visible: true,
            sortable: true,
            width: '150px'
        },
        {name: 'Acciones', selector: 'acciones', type: 'string', visible: true, width: '75px'}
    ];

    useEffect(() => {
        dispatch(setPageinfo({count: 0, hasNextPage: false, hasPreviousPage: false, limit: 10, offset: 0}));
    }, [])

    useEffect(() => {
        getDespachoCollectionLazyQuery({
            variables: {
                inputPagination: {
                    limit: datagridLimit,
                    offset: datagridOffset
                },
                inputWhere: datagridWhere ? datagridWhere : {
                    // entidadorigen_id: {is: parseFloat(localStorage.getItem('unicodigoEntidad') as any)},
                    usuariocreacion_id: {contains: sessionStorage.getItem("usuarioId_terminal")},
                    tipotransaccion_id: {is: Constantes.TIPO_TRANSACCION_EGRESO_DESPACHO_PACIENTE}
                },
                inputOrder: {
                    desc: 'id'
                }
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
                        offset: pageInfo.offset
                    }))
                dispatch(setDataGridRecord({dataGridRecord: c.despachoCollection.data}))
            }
        })
    }, [datagridLimit, datagridOffset,datagridWhere])

    const cerrarViewModal = () => {
        setModalViewOpen(false);
        setRow(null);
    };


    const cerrarPDFModal = () => {
        setModalPDFOpen(false);
        setRow(null);
    };

    return (
        <>
            <div className="p-8 pb-2 pt-2 w-full grid grid-cols-2">
                <legend className="text-blue-500 justify-start p-2 text-lg font-semibold">
                    Lista de Despachos
                </legend>
                <div className="justify-center grid grid-cols-1 md:grid-cols-1">
                    <SearchDespacho
                        datagridLimit={datagridLimit}
                        datagridOffset={datagridOffset}
                        dispatch={dispatch}
                        placeholder="Filtrar por:"
                        setDataGridRecord={setDataGridRecord}
                        setMensajeGridDespachos={setMensajeGridDespachos}
                        setLoadingSearchDespachos={setLoadingSearchDespachos}
                    />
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
                    estados=''
                    metodos={{setDatagridPaginationLimit, setDatagridPaginationOffset}}
                    variables={{datagridLimit, datagridOffset, datosBusquedaFiltro, filtroSearch}}
                    viewDrawer={viewDrawer}
                    exportcsv={true}
                    onView={true}
                    onPrint={true}
                    onClickPrint={openPDF}
                    view={<ViewDespacho isOpen={modalViewOpen} despacho={row} cancelar={cerrarViewModal}/>}
                    print={<BotonImprimir recetaProductos={[]} ref={botonImprimirRef}/>}
                />
            </fieldset>
            </div>
        </>
    )
}


