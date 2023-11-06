import React, {useEffect, useState} from 'react';
import {useDispatch, useSelector} from "react-redux";
import {RootState} from "@presentation/stores";
import {
    setDatagridPaginationLimit,
    setDatagridPaginationOffset,
    setDataGridRecord,
    setPageinfo
} from "@presentation/actions";
import {graphql,Datatable} from "@msp/shared";

interface IGridValues  {
    name: string;
    selector: string|null
    type:string
    visible:boolean|null
    sortable?:boolean|null
    width:string|null,
    status?: string|null
};

export const Despachos=()=> {

    const dispatch= useDispatch();
    const { datagridLimit, datagridOffset,filtroSearch, dataGridRecord, pageInfo, datagridWhere, viewGridModal, viewDrawer, cache, datosBusquedaFiltro }:any= useSelector<RootState>( (state) => state.utilitario);
    const { viewGridModalPDF }:any =useSelector<RootState>((state)=>state.utilitario);
    const { useDespachoCollectionLazyQuery }= graphql;
    const [ getDespachoCollectionLazyQuery,{loading} ] = useDespachoCollectionLazyQuery();

    const columns:IGridValues[] = [
        { name: 'Id', selector: 'id', type: "integer", visible: false, sortable: true, width:'0%' },
        { name: 'N°', selector: 'num', type: 'string', visible: true, width:'50px' },
        { name: 'Número Despacho',selector: 'numerotransaccion', type: 'string', visible: true, sortable:true, width:'150px' },
        { name: 'Paciente', selector: 'colaborador.nombre', type: "string", visible: true, sortable: true, width:'200px' },
        { name: 'Fecha', selector: 'fechaegreso', type: "date", visible: true, sortable: true, width:'150px'},
        { name: 'Punto Despacho', selector: 'turno.terminal.nombre', type: "string", visible: true, sortable: true, width:'175px' },
        { name: 'Turno', selector: 'turno.numeroturno', type: "string", visible: true, sortable: true, width:'100px' },
        { name: 'Número Receta',selector: 'documentorespaldo', type: 'string', visible: true, sortable:true, width:'150px' },
        { name: 'Tipo Transacción', selector: 'tipotransaccion.nombre', type: "string", visible: true, sortable: true, width:'150px' },
        { name: 'Usuario Despacho', selector: 'usuariocreacion.nombre', type: "string", visible: true, sortable: true, width:'175px' },
        { name: 'Acciones', selector: 'acciones', type:'string', visible: true, width:'100px' }
    ];

    useEffect(()=>{
        dispatch(setPageinfo({count:0, hasNextPage:false, hasPreviousPage:false, limit:10, offset:0}));
    },[])

    useEffect(() => {
        getDespachoCollectionLazyQuery({variables:{
                inputPagination:{
                    limit:datagridLimit,
                    offset:datagridOffset
                },
                inputWhere:datagridWhere ? datagridWhere : {entidadorigen_id:{is:parseFloat(localStorage.getItem('unicodigoEntidad') as any)}, usuariocreacion_id: { contains: localStorage.getItem("userId") }},
                inputOrder:{
                    desc:'id'
                }
            },
            fetchPolicy: cache,
            onCompleted:(c:any)=>{
                dispatch(setPageinfo({
                    count:pageInfo.count,
                    hasNextPage:pageInfo.hasNextPage,
                    hasPreviousPage:pageInfo.hasPreviousPage,
                    limit:pageInfo.limit,
                    offset:pageInfo.offset
                }))
                dispatch(setDataGridRecord({dataGridRecord:c.despachoCollection.data}))
            }
        })
    }, [datagridLimit, datagridOffset,datagridWhere])

    return (
        <>
            <div className="isolate bg-white px-6 py-4 sm:py-12 lg:px-8 min-h-screen mb-7">
                <fieldset className="border p-4 w-full rounded-lg mb-4">
                    <legend className="text-sm font-semibold text-gray-500">
                        Despachos
                    </legend>
                <div className="text-center">

                {/*{(viewGridModalPDF.open)&&*/}
            {/*<ViewDespachoPDF dispatch={dispatch} viewGridModalPDF={viewGridModalPDF}  setOpen={setViewGridModalPDF} />*/}
            {/*}*/}
            <Datatable
                dispatch={dispatch}
                datos={dataGridRecord}
                pageInfo={pageInfo}
                cabecera={columns}
                // onhandleClick={onhandleClickDespacho}
                // permisos={btnSegurityDespacho({onEdit:false,onView:true,onDelete:false, onPrint:true})}
                load={loading}
                fixed={true}
                estados=''
                metodos={{setDatagridPaginationLimit, setDatagridPaginationOffset}}
                variables={{datagridLimit, datagridOffset, datosBusquedaFiltro, filtroSearch}}
                viewGridModal={viewGridModal}
                // setOpen={setViewGridModal}
                // setViewDrawer={setViewDrawer}
                viewDrawer={viewDrawer}
                // view={<FormDespachoView/>}
                // setOpenPDF={setViewGridModalPDF}
                // onhandleClickPrint={(row:any)=>{dispatch(setViewGridModalPDF({open:true,title:'Comprobante Despacho',data:row}))}}
            />
                </div>
                </fieldset>
            </div>
        </>
    )
}

