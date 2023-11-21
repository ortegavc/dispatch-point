import { createSlice } from '@reduxjs/toolkit'
import { initialStateUtil } from "@application/useCases";


export const utilitarioActions = createSlice({
    name:'utilitario',
    initialState:initialStateUtil,
    reducers:{
        resetAction: (state) => {

            state.datagridLimit  = 10;
            state.datagridOffset = 0;
            state.datagridWhere = null;
            state.datagridOrder = null;

            state.dataSaveSuccess= false;
            state.dataSaveError= false;
            state.dataSaveRecord= null;

            state.viewModal.open=false;

            state.navegacion.formularioNavegacion=true;
            state.navegacion.recordNavegacion=false;
            state.navegacion.searchNavegacion=false;
            state.navegacion.newItemNavegacion=false;
            state.navegacion.etiquetaNavegacion=false;

            state.entidadesList= null;

            state.pageInfo.count =0;
            state.pageInfo.hasNextPage =false;
            state.pageInfo.hasPreviousPage =false;
            state.pageInfo.limit = 0;
            state.pageInfo.offset = 0;

            state.pageInfoNew.count =0;
            state.pageInfoNew.hasNextPage =false;
            state.pageInfoNew.hasPreviousPage =false;
            state.pageInfoNew.limit = 0;
            state.pageInfoNew.offset = 0;

            state.dataGridRecord = [];
            state.dataGridRecordNew = [];

            state.datosBusquedaFiltro=null;

            state.cache='cache-first';

        },


        onNew:(state)=>{
            state.isNewRecord =true;
            state.isCompleteRecord =false;
        },
        onEdit:(state)=>{
            state.isEditRecord =true;
            state.isCompleteRecord =false;
        },
        onDelete:(state)=>{
            state.isDeleteRecord =true;
            state.isCompleteRecord =false;
        },
        onError:(state,action)=>{
            state.isErrorRecord =action.payload;
        },
        onComplete:(state,action)=>{
            state.isCompleteRecord =action.payload;
        },
        setDatagridPaginationLimit :(state,action)=>{
            state.datagridLimit = action.payload;
        },
        setDatagridPaginationOffset :(state,action)=>{
            state.datagridOffset = action.payload;
        },
        setDatagridWhere:(state,action)=>{
            state.datagridWhere = action.payload;
        },
        setDatagridPaginationLimitNew :(state,action)=>{
            state.datagridLimitNew = action.payload;
        },
        setDatagridPaginationOffsetNew :(state,action)=>{
            state.datagridOffsetNew = action.payload;
        },
        setDatagridWhereNew:(state,action)=>{
            state.datagridWhereNew = action.payload;
        },
        setDatosBusquedaFiltros:(state,action)=>{
            state.datosBusquedaFiltro = action.payload;
        },
        setDatagridOrder:(state,action)=>{
            state.datagridOrder = action.payload;
        },
        setStatusSaveSuccess:(state)=>{
            state.dataSaveSuccess = true;
            state.dataSaveError = false;
        },
        setStatusSaveError:(state)=>{
            state.dataSaveSuccess = false;
            state.dataSaveError = true;
        },
        setResetStatusSave:(state)=>{
            state.dataSaveSuccess = false;
            state.dataSaveError = false;
        },
        setStatusSaveRecord:(state,action)=>{
            state.dataSaveRecord = action.payload;
        },

        setEntidadListado:(state,action)=>{
            state.entidadesList = action.payload;
        },
        setPageinfo:(state,action)=>{
            state.pageInfo.count=(action.payload.count)?action.payload.count:0;
            state.pageInfo.hasNextPage=(action.payload.hasNextPage)?action.payload.hasNextPage:false;
            state.pageInfo.hasPreviousPage=(action.payload.hasPreviousPage)?action.payload.hasPreviousPage:false;
            state.pageInfo.limit=(action.payload.limit)?action.payload.limit:0;
            state.pageInfo.offset=(action.payload.offset)?action.payload.offset:0;
        },
        setPageinfoNew:(state,action)=>{
            state.pageInfoNew.count=(action.payload.count)?action.payload.count:0;
            state.pageInfoNew.hasNextPage=(action.payload.hasNextPage)?action.payload.hasNextPage:false;
            state.pageInfoNew.hasPreviousPage=(action.payload.hasPreviousPage)?action.payload.hasPreviousPage:false;
            state.pageInfoNew.limit=(action.payload.limit)?action.payload.limit:0;
            state.pageInfoNew.offset=(action.payload.offset)?action.payload.offset:0;
        },
        setDataGridRecord:(state,action)=>{
            state.dataGridRecord=(action.payload.dataGridRecord)?action.payload.dataGridRecord:null
        },
        setDataGridRecordNew:(state,action)=>{
            state.dataGridRecordNew=(action.payload.dataGridRecord)?action.payload.dataGridRecord:null
        },
        deleteDataGridRecord:(state,action)=>{
            state.dataGridRecord=state.dataGridRecord.filter((record: { id: any; }) => record.id !== action.payload.id
              );

        },
        setCache:(state,action)=>{
            state.cache = action.payload;
        },
        setLoadView:(state,action)=>{
            state.loadView=action.payload;
        },
        setNavegacion:(state,action)=>{
            state.navegacion.formularioNavegacion=(action.payload.formularioNavegacion)?action.payload.formularioNavegacion:false;
            state.navegacion.recordNavegacion=(action.payload.recordNavegacion)?action.payload.recordNavegacion:false;
            state.navegacion.searchNavegacion=(action.payload.searchNavegacion)?action.payload.searchNavegacion:false;
            state.navegacion.newItemNavegacion=(action.payload.newItemNavegacion)?action.payload.newItemNavegacion:false;
            state.navegacion.etiquetaNavegacion=(action.payload.etiquetaNavegacion)?action.payload.etiquetaNavegacion:false;
        },
        setViewDrawer:(state,action)=>{
            state.viewDrawer.open=(action.payload.open)?action.payload.open:false;
        },
        setViewModal:(state,action)=>{
            state.viewModal.open=(action.payload.open)?action.payload.open:false;
        },

    },
})


export const {
    resetAction,onNew,onEdit,onDelete,onError,setDatosBusquedaFiltros,
    onComplete,setEntidadListado,
    setDatagridPaginationLimit, setDatagridPaginationOffset, setNavegacion, setViewDrawer, setViewModal,
    setDatagridPaginationLimitNew, setDatagridPaginationOffsetNew,setDatagridWhereNew,setDataGridRecordNew,
    setPageinfo,setPageinfoNew,setDataGridRecord,setCache,setDatagridWhere, setDatagridOrder,
    setStatusSaveSuccess, setStatusSaveError, setResetStatusSave, setStatusSaveRecord,
    setLoadView,deleteDataGridRecord
} = utilitarioActions.actions
