import React, { FC, useEffect, useState } from 'react'
import {format} from "date-fns";
import DataTable,{ ExpanderComponentProps, TableColumn } from "react-data-table-component";
import { CSVLink } from "react-csv";
import {Download2Fill} from "@components/views/ViewIcons";
import {EyeIcon,DocumentArrowDownIcon} from "@heroicons/react/24/solid";


interface columnacampos {
    name: string
    selector: any
    type: string
    sortable: boolean
    width: boolean
    exportable: boolean
    decimal: number
    visible: boolean
    status?:string
    conditionalCellStyles?:any
    value?: string
    columnaCondicion?:string
    valorCondicion?:string
    exportcsv?:boolean
    onView?:boolean
    onPrint?:boolean
}

export function Datatable(props: any) {
    const {
            dispatch, datos, pageInfo, cabecera, onClickView, onClickPrint, onhandleClick, onhandleClickNew, metodos={},variables={},load, fixed,estados=[], valores=[],
            viewGridModal, setOpen, setOpenNew, view, print, viewNew, columnaCondicion, valorCondicion,setViewDrawer,viewDrawer,viewGridModalNew,
            variablesNew={},pageInfoNew,metodosNew={},opt=null, exportcsv=true, onView=false, onPrint=false,customStyles,setOpenPDF,onhandleClickPrint
            } = props;

    const { setDatagridPaginationLimit, setDatagridPaginationOffset, setDatosBusquedaFiltros, resetFiltro } = metodos;
    const { setDatagridPaginationLimitNew, setDatagridPaginationOffsetNew, setDatosBusquedaFiltrosNew, resetFiltroNew } = metodosNew;

    const { datagridLimit, datagridOffset, datosBusquedaFiltro, filtroSearch } = variables;
    const { datagridLimitNew, datagridOffsetNew, datosBusquedaFiltroNew, filtroSearchNew } = variablesNew;


    const  totalRows = pageInfo?.count;
    const  totalRowsNew = pageInfoNew?.count;

    const paginaActual = datagridOffset/datagridLimit;
    const paginaActualNew = datagridOffsetNew/datagridLimitNew;

    const [showFiltros, setShowFiltros] = useState<any[]>([]);
    const [ exportCsv,setExportCsv ]=useState<any[]>([]);
    const [expandableRows, setExpandableRows] = useState<boolean>(false);

    useEffect(() =>{
        let showFiltros1:any = [];
        let keysFiltro:any = [];
        let keysWhere:any = [];
        let keysArrayFiltro:any = [];
        if (datosBusquedaFiltro) {
            keysFiltro = Object.entries(datosBusquedaFiltro)
            keysFiltro.map((elem:any) =>{elem[0] === 'filtro' ? keysArrayFiltro = elem[1] : null})
        }
        if (filtroSearch) {
            keysWhere = Object.entries(filtroSearch)
        }
        keysArrayFiltro.filter((campoFiltro:any, i:number) => {
            for (let j=0; j<keysWhere.length;j++){
                let datoValor = '';
                if (keysWhere[j][0] === campoFiltro.filtro) {
                    keysFiltro.map((elemen:any) =>{elemen[0] === campoFiltro.item ? elemen[1]?.id ? datoValor = [campoFiltro.nombre]+' : ' + elemen[1].nombre : datoValor = [campoFiltro.nombre]+' : ' + elemen[1] : null})
                    let hayDato = showFiltros1.filter((elemento:any) => elemento.datoPresentar === datoValor);
                    if (hayDato.length === 0) {
                        showFiltros1 = [...showFiltros1, {datoPresentar:datoValor, filtroWhere: campoFiltro.filtro, filtroBusqueda:campoFiltro.item}];
                    }
                }
            }
        })
        setShowFiltros(showFiltros1)

    },[datosBusquedaFiltro, filtroSearch])

    const handlePageChange = async (page:any) => {
        dispatch(setDatagridPaginationOffset((datagridLimit*(page - 1))))
    };

    const handlePerRowsChange = async (newPerPage:any, page:any) => {
        dispatch(setDatagridPaginationLimit(newPerPage))
        dispatch(setDatagridPaginationOffset(0))
    };


    const handlePageChangeNew = async (page:any) => {
        dispatch(setDatagridPaginationOffsetNew((datagridLimitNew*(page - 1))))
    };

    const handlePerRowsChangeNew = async (newPerPage:any, page:any) => {
        dispatch(setDatagridPaginationLimitNew(newPerPage))
        dispatch(setDatagridPaginationOffsetNew(0))
    };

    const getNestedFieldValue = (obj:any, field:string, tipo:any=null, decimal:any=null) => {
        switch(tipo){
            case 'float':
                return (obj[field])?parseFloat(obj[field]).toFixed(decimal):0;
                break;
            case 'integer':
                return (obj[field])?parseInt(obj[field]):0;
                break;
            case 'date':
                return (obj[field])?format(new Date(obj[field]),'yyyy-MM-dd'):null;
                break;
            case 'datetime':
                return (obj[field])?format(new Date(obj[field]),'yyyy-MM-dd HH:mm:ss'):null;
                break;
            case 'stringobj':
                const keysString = field.split(',');
                let elementoString = null;
                for(let i=0;i<keysString.length;i++){
                    let keys = keysString[i].split('.');
                    elementoString=keys.reduce((value, key) => (value ? value[key] : ''), obj);
                    if (elementoString !== '') {
                        break;
                    }
                }
                return elementoString?elementoString:localStorage.getItem('nombreEntidad');
                break;
            default:
                const keys = field.split('.');
                return keys.reduce((value, key) => (value ? value[key] : ''), obj);
        }
    };




    const columns = cabecera.map((column:columnacampos) => {
        switch (column.selector) {
            case 'acciones':
                return {
                    name: 'Acciones',
                    width: column.width,
                    omit: !column.visible,
                    compact:true,
                    cell: (row:any) => (

                        <>
                            {onView ? <>
                        <div className="flex-initial w-10">
                            <button type="button"
                                className="px-2 py-2 rounded bg-white-600 font-medium text-center hover:bg-white-500 disabled:opacity-75"
                                onClick={() => onClickView(row)}
                            >
                                <EyeIcon className="fill-indigo-600 h-5"
                                         aria-hidden="true"/>
                            </button>{" "}
                        </div></> : null }
                            {onPrint ? <>
                        <div className="flex-initial w-10">
                            <button type="button"
                                    className="px-2 py-2 rounded bg-white-600 font-medium text-center hover:bg-white-500 disabled:opacity-75"
                                    onClick={() => onClickPrint(row)}
                            >
                                <DocumentArrowDownIcon
                                    className="text-red-500 h-5"
                                    aria-hidden="true"
                                />
                            </button>{" "}
                        </div></> : null }
                            </>
                        // 'demo'
                        // <GrupalBtn
                        //     onNew={(dataStatus?.new)?(row[dataStatus?.new?.colum] == dataStatus?.new?.valor)?true:false:onNew ? true: false}
                        //     onEdit={(dataStatus?.edit)?(row[dataStatus?.edit?.colum] == dataStatus?.edit?.valor)?true:false:onEdit ? true: false }
                        //     onView={(dataStatus?.view)?(row[dataStatus?.view?.colum] == dataStatus?.view?.valor)?true:false:onView ? true: false}
                        //     onAdd={(dataStatus?.add)?(row[dataStatus?.add?.colum] == dataStatus?.add?.valor)?true:false:onAdd ? true: false}
                        //     onDelete={(dataStatus?.delete)?(row[dataStatus?.delete?.colum] == dataStatus?.delete?.valor)?true:false:onDelete ? true: false}
                        //     onPrint={(dataStatus?.print)?(row[dataStatus?.print?.colum] == dataStatus?.print?.valor)?true:false:onPrint ? true: false}
                        //     onSelect={onSelect}
                        //     onClickEdit={() => {(!opt)?onhandleClick(row, 'edit',dispatch,setOpen):onhandleClickNew(row, 'edit',dispatch)}}
                        //     onClickDelete={() => {(!opt)?onhandleClick(row, 'delete',dispatch,setOpen):onhandleClickNew(row, 'delete',dispatch)}}
                        //     onClickAdd={() => {(!opt)?onhandleClick(row, 'add',dispatch,setOpen):onhandleClickNew(row, 'add',dispatch)}}
                        //     onClickView={() => {(!opt)?onhandleClick(row, 'view',dispatch,setOpen):onhandleClickNew(row, 'view',dispatch)}}
                        //     onClickNew={() => {onhandleClick(row, 'new',dispatch,setOpenNew)}}
                        //     onClickPrint={() => onhandleClickPrint(row)}
                        //     onClickSelect={() => {(!opt)?onhandleClick(row, 'select',dispatch,setOpen):onhandleClickNew(row, 'select',dispatch)}}
                        //     iconBtn={
                        //         {
                        //             iconNew:dataStatus?.new?.icon, iconEdit:dataStatus?.edit?.icon,iconView:dataStatus?.view?.icon,
                        //             iconAdd:dataStatus?.add?.colum,iconDelete:dataStatus?.delete?.icon,iconPrint:dataStatus?.print?.icon
                        //         }
                        //     }
                        //     title={
                        //         {
                        //             titleNew:dataStatus?.new?.title, titleEdit:dataStatus?.edit?.title,titleView:dataStatus?.view?.title,
                        //             titleAdd:dataStatus?.add?.title,titleDelete:dataStatus?.delete?.title,titlePrint:dataStatus?.print?.title
                        //         }
                        //     }
                        // />
                    ),
                    button: false
                };
            case 'num':
                return {
                    name: column.name,
                    width: column.width,
                    omit: !column.visible,
                    cell: (row:any,index:number) => (
                        (!opt)?datagridOffset + 1 + index:datagridOffsetNew + 1 + index
                    ),
                    ignoreRowClick: true,
                    allowOverflow: true,
                    button: true,
                };

            default:
                return {
                    name: column.name,
                    selector: (row:any) => getNestedFieldValue(row, column.selector, column.type, column.decimal ),
                    sortable: column.sortable,
                    width: column.visible ? column.width : 0,
                    omit: !column.visible,
                    wrap: true
                }
        }
    });

    useEffect(()=>{
        if(datos.length >0){

            if (Array.isArray(datos[0]?.groups) && datos[0].groups?.length > 0) {

                setExpandableRows(true)
            }

            let keys;
            let dataExport:{}[]=[];
                datos.forEach((element:any) => {
                    let databasic:{}[]=[]
                    cabecera.map((column:columnacampos) => {
                        (column.status)? keys = column.status.split('.'): keys = column.selector.split('.')

                        const valorAux= keys.reduce((value:any, key:any) => (value ? value[key] : ''), element)
                        if(valorAux){
                            databasic={...databasic,[column.name]:valorAux};
                        }
                        if(column.type=="integer" && valorAux==0){
                            databasic={...databasic,[column.name]:valorAux};
                        }
                    })
                    dataExport=[...dataExport,databasic];
                })
            setExportCsv(dataExport)
        }
    },[datos])

    const ExpandedComponent: React.FC<ExpanderComponentProps<any>> = ({ data }) => {

        const keys = Object.keys(data.groups[0]);
        let colGroup: TableColumn<columnacampos>[] = [];
        if (Array.isArray(keys) && keys.length > 0) {
            setExpandableRows(true)
            keys.map((col: string) => {
                colGroup.push(
                    {
                        name: col.replace('_'," "),
                        selector: (row: any) => getNestedFieldValue(row, col),
                    }
                )
            })

        } else {
            setExpandableRows(true)
        }


        return (
            <DataTable
                columns={colGroup}
                data={data?.groups}
            />
        );

    };


    return (
        <div>
            {onView ? view : null}
            {/*{(viewGridModal && viewGridModal.opt !== 'A')&&''*/}
            {/*   //Modal*/}
            {/*}*/}

            {/*{(viewGridModalNew)&&*/}
            {/*   '' //Modal View*/}
            {/*}*/}
            {/*{(estados)&&*/}
            {/*   '' //Estados*/}
            {/*}*/}

            {onPrint ? print : null}

            {exportcsv?<>
                <div className="flex pt-0">
                    <CSVLink filename={"datos.csv"} data={exportCsv} className="" >
                         <button  className="flex items-center gap-3 mt-2 text-green-600 normal-case border p-2 rounded-lg" color="green">
                            <span className="lg:block">Exportar CSV</span>
                             <Download2Fill className="w-4 h-4 fill-green-600"/>
                         </button>
                    </CSVLink>
                </div>
            </>:null}


            <DataTable
                columns={columns}
                data={datos}
                responsive={true}
                pagination
                paginationComponentOptions={{
                    rowsPerPageText: 'Filas por página',
                    rangeSeparatorText: 'de',
                    selectAllRowsItem: true,
                    selectAllRowsItemText: 'Todos',
                }}
                noDataComponent="No se registran datos"
                progressPending={load}
                paginationServer
                paginationDefaultPage={(!opt)?paginaActual + 1:paginaActualNew + 1}
            	paginationTotalRows={(!opt)?totalRows:totalRowsNew}
                paginationPerPage={(!opt)?datagridLimit:datagridLimitNew}
            	onChangeRowsPerPage={(!opt)?handlePerRowsChange:handlePerRowsChangeNew}
            	onChangePage={(!opt)?handlePageChange:handlePageChangeNew}
                progressComponent={'Cargando....'}
                highlightOnHover
                fixedHeaderScrollHeight="450px"
                fixedHeader={fixed}
                expandableRows={expandableRows}
                expandableRowsComponent={ExpandedComponent}
                customStyles={customStyles}
                selectableRowsSingle
            />
        </div>
    );

}
